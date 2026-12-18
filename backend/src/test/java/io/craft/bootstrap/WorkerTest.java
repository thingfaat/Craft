package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.*;
import static org.awaitility.Awaitility.await;

import io.craft.execution.infrastructure.IntentTrigger;
import io.craft.execution.infrastructure.LeaseWorker;
import io.craft.execution.infrastructure.LeaseWorker.Lease;
import io.craft.execution.infrastructure.LeaseWorker.Result;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.*;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.quartz.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class WorkerTest {
    @Autowired DataSource source;

    static class Jobs implements LeaseWorker.Queue, IntentTrigger.Sink {
        final JdbcTemplate jdbc;

        Jobs(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
            jdbc.execute(
                    """
                create table job_probe(id bigint generated always as identity primary key,
                origin text, scheduled timestamptz, unique(origin,scheduled),
                state text not null default 'PENDING', epoch bigint not null default 0,
                owner text, expires timestamptz, cancelled boolean not null default false,
                attempted boolean not null default false, retry_after timestamptz)
                """);
        }

        public void enqueue(TriggerKey key, Instant scheduled) {
            jdbc.update(
                    "insert into job_probe(origin,scheduled) values (?,?) on conflict do nothing",
                    key.toString(),
                    java.sql.Timestamp.from(scheduled));
        }

        public Optional<Lease> claim(String owner) {
            jdbc.update(
                    "update job_probe set state='UNKNOWN' where state='RUNNING' and attempted and expires<=clock_timestamp()");
            return jdbc
                    .query(
                            """
                with selected as (select id from job_probe where not cancelled and
                (state='PENDING' or (state='RETRYABLE_FAILED' and retry_after<=clock_timestamp())
                or (state='RUNNING' and not attempted and expires<=clock_timestamp()))
                order by id limit 1 for update skip locked)
                update job_probe j set state='RUNNING',attempted=false,epoch=epoch+1,owner=?,
                expires=clock_timestamp()+interval '60 seconds'
                from selected where j.id=selected.id returning j.id,owner,epoch
                """,
                            (rs, i) -> new Lease(rs.getLong(1), rs.getString(2), rs.getLong(3)),
                            owner)
                    .stream()
                    .findFirst();
        }

        static final String LIVE =
                " where id=? and owner=? and epoch=? and state='RUNNING' and not cancelled and expires>clock_timestamp()";

        public boolean beginAttempt(Lease lease) {
            return jdbc.update(
                            "update job_probe set attempted=true" + LIVE + " and not attempted",
                            lease.id(),
                            lease.owner(),
                            lease.epoch())
                    == 1;
        }

        public boolean renew(Lease lease) {
            return jdbc.update(
                            "update job_probe set expires=clock_timestamp()+interval '60 seconds'"
                                    + LIVE,
                            lease.id(),
                            lease.owner(),
                            lease.epoch())
                    == 1;
        }

        public boolean finish(Lease lease, Result result) {
            return jdbc.update(
                            "update job_probe set state=?, retry_after=clock_timestamp()+interval '1 second'"
                                    + LIVE,
                            result.name(),
                            lease.id(),
                            lease.owner(),
                            lease.epoch())
                    == 1;
        }
    }

    @Test
    void quartzRestartOnlyEnqueuesIntent() throws Exception {
        try (var pg = new IsolatedDatabase(source)) {
            var jobs = new Jobs(pg.jdbc);
            new ResourceDatabasePopulator(
                            new ClassPathResource(
                                    "org/quartz/impl/jdbcjobstore/tables_postgres.sql"))
                    .execute(pg.db);
            var first = IntentTrigger.scheduler(pg.db, jobs);
            first.afterPropertiesSet();
            var key = new TriggerKey("once");
            Instant scheduled;
            try {
                scheduled =
                        first.getScheduler()
                                .scheduleJob(
                                        JobBuilder.newJob(IntentTrigger.class)
                                                .withIdentity("probe")
                                                .build(),
                                        TriggerBuilder.newTrigger()
                                                .withIdentity(key)
                                                .startNow()
                                                .build())
                                .toInstant();
            } finally {
                first.destroy();
            }
            var second = IntentTrigger.scheduler(pg.db, jobs);
            second.afterPropertiesSet();
            try {
                assertThat(second.getScheduler().checkExists(key)).isTrue();
                second.start();
                await().atMost(10, TimeUnit.SECONDS)
                        .until(
                                () ->
                                        pg.jdbc.queryForObject(
                                                        "select count(*) from job_probe",
                                                        Integer.class)
                                                == 1);
                jobs.enqueue(key, scheduled);
                assertThat(pg.jdbc.queryForList("select state from job_probe", String.class))
                        .containsExactly("PENDING");
            } finally {
                second.destroy();
            }
        }
    }

    @Test
    void competingClaimsExpiryAndFencing() throws Exception {
        try (var pg = new IsolatedDatabase(source);
                var pool = Executors.newFixedThreadPool(2)) {
            var jobs = new Jobs(pg.jdbc);
            jobs.enqueue(new TriggerKey("once"), Instant.EPOCH);
            var barrier = new CyclicBarrier(2);
            Callable<Optional<Lease>> claim =
                    () -> {
                        barrier.await(5, TimeUnit.SECONDS);
                        return pg.tx.execute(tx -> jobs.claim(Thread.currentThread().getName()));
                    };
            var a = pool.submit(claim);
            var b = pool.submit(claim);
            var winners =
                    java.util.stream.Stream.of(
                                    a.get(5, TimeUnit.SECONDS), b.get(5, TimeUnit.SECONDS))
                            .flatMap(Optional::stream)
                            .toList();
            assertThat(winners).hasSize(1);
            var old = winners.getFirst();
            assertThat(jobs.renew(old)).isTrue();
            pg.jdbc.update("update job_probe set expires=clock_timestamp()");
            assertThat(jobs.renew(old)).isFalse();
            var next = jobs.claim("restart").orElseThrow();
            assertThat(next.epoch()).isGreaterThan(old.epoch());
            assertThat(jobs.finish(old, Result.SUCCEEDED)).isFalse();
            assertThat(jobs.beginAttempt(old)).isFalse();
            assertThat(jobs.beginAttempt(next)).isTrue();
            pg.jdbc.update("update job_probe set expires=clock_timestamp()");
            assertThat(jobs.claim("other")).isEmpty();
            assertThat(pg.jdbc.queryForObject("select state from job_probe", String.class))
                    .isEqualTo("UNKNOWN");
        }
    }

    @Test
    void retryAndUnknownOutcome() throws Exception {
        try (var pg = new IsolatedDatabase(source)) {
            var jobs = new Jobs(pg.jdbc);
            var worker = new LeaseWorker(pg.manager, jobs);
            jobs.enqueue(new TriggerKey("once"), Instant.EPOCH);
            assertThatThrownBy(
                            () ->
                                    pg.tx.executeWithoutResult(
                                            tx ->
                                                    worker.runOnce(
                                                            "a",
                                                            (lease, beat) -> Result.SUCCEEDED)))
                    .isInstanceOf(IllegalStateException.class);
            assertThat(
                            worker.runOnce(
                                    "a",
                                    (lease, beat) -> {
                                        assertThat(
                                                        TransactionSynchronizationManager
                                                                .isActualTransactionActive())
                                                .isFalse();
                                        assertThat(beat.getAsBoolean()).isTrue();
                                        return Result.RETRYABLE_FAILED;
                                    }))
                    .isTrue();
            pg.jdbc.update("update job_probe set retry_after=clock_timestamp()");
            assertThatThrownBy(
                            () ->
                                    worker.runOnce(
                                            "b",
                                            (lease, beat) -> {
                                                throw new IllegalStateException("lost reply");
                                            }))
                    .hasMessage("lost reply");
            assertThat(worker.runOnce("c", (lease, beat) -> Result.SUCCEEDED)).isFalse();
            assertThat(pg.jdbc.queryForObject("select state from job_probe", String.class))
                    .isEqualTo("UNKNOWN");
        }
    }

    @Test
    void boundedPoolCompletesOnceAndHonorsCancellation() throws Exception {
        try (var pg = new IsolatedDatabase(source);
                var pool = LeaseWorker.pool(1, 1)) {
            var jobs = new Jobs(pg.jdbc);
            var worker = new LeaseWorker(pg.manager, jobs);
            jobs.enqueue(new TriggerKey("single"), Instant.EPOCH);
            var completed =
                    pool.submit(
                            () ->
                                    worker.runOnce(
                                            "worker",
                                            (lease, beat) -> {
                                                assertThat(Thread.currentThread().getName())
                                                        .startsWith("craft-worker-");
                                                assertThat(
                                                                pg.jdbc.queryForObject(
                                                                        "select attempted from job_probe",
                                                                        Boolean.class))
                                                        .isTrue();
                                                return Result.SUCCEEDED;
                                            }));
            assertThat(completed.get(5, TimeUnit.SECONDS)).isTrue();
            assertThat(pg.jdbc.queryForObject("select state from job_probe", String.class))
                    .isEqualTo("SUCCEEDED");
            jobs.enqueue(new TriggerKey("cancel"), Instant.EPOCH);
            var lease = jobs.claim("worker").orElseThrow();
            pg.jdbc.update("update job_probe set cancelled=true where id=?", lease.id());
            assertThat(jobs.beginAttempt(lease)).isFalse();
            assertThat(jobs.renew(lease)).isFalse();
            assertThat(jobs.finish(lease, Result.SUCCEEDED)).isFalse();
        }
    }
}
