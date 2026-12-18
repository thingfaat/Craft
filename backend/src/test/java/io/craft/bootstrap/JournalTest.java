package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.*;

import io.craft.orchestration.CommandJournal;
import io.craft.orchestration.CommandJournal.Key;
import io.craft.orchestration.CommandJournal.Receipt;
import io.craft.orchestration.ProtectedTransaction;
import io.craft.shared.AuditUnavailable;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.modulith.events.core.EventPublicationRepository;
import org.springframework.modulith.events.core.EventSerializer;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.IllegalTransactionStateException;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class JournalTest {
    @Autowired DataSource source;

    private static AnnotationConfigApplicationContext registry(IsolatedDatabase pg)
            throws Exception {
        var context = new AnnotationConfigApplicationContext();
        context.getBeanFactory().registerSingleton("dataSource", pg.db);
        context.registerBean(JdbcTemplate.class, () -> pg.jdbc);
        context.registerBean(
                EventSerializer.class,
                () ->
                        new EventSerializer() {
                            public Object serialize(Object event) {
                                return event.toString();
                            }

                            public <T> T deserialize(Object value, Class<T> type) {
                                return type.cast(UUID.fromString(value.toString()));
                            }
                        });
        context.register(
                Class.forName(
                        "org.springframework.modulith.events.jdbc.JdbcEventPublicationAutoConfiguration"));
        context.refresh();
        return context;
    }

    private static class Store implements CommandJournal.Store {
        final JdbcTemplate jdbc;
        volatile boolean authorized = true;

        Store(JdbcTemplate jdbc) {
            this.jdbc = jdbc;
            jdbc.execute(
                    "create table receipt(subject text,action text,token text,digest text not null,effect uuid,primary key(subject,action,token))");
            jdbc.execute("create table effect(id uuid primary key)");
            jdbc.execute("create table consumed(id uuid primary key)");
        }

        public void lockAndAuthorize(Key key) {
            if (!authorized) throw new AccessDeniedException("revoked");
        }

        public boolean reserve(Key key, String digest) {
            return jdbc.update(
                            "insert into receipt values (?,?,?,?,null) on conflict do nothing",
                            key.subject(),
                            key.action(),
                            key.token(),
                            digest)
                    == 1;
        }

        public Receipt applied(Key key) {
            return jdbc.queryForObject(
                    "select digest,effect from receipt where subject=? and action=? and token=?",
                    (rs, i) -> new Receipt(rs.getString(1), rs.getObject(2, UUID.class)),
                    key.subject(),
                    key.action(),
                    key.token());
        }

        public void complete(Key key, UUID effect) {
            assertThat(
                            jdbc.update(
                                    "update receipt set effect=? where subject=? and action=? and token=?",
                                    effect,
                                    key.subject(),
                                    key.action(),
                                    key.token()))
                    .isOne();
        }

        UUID write() {
            UUID effect = UUID.randomUUID();
            jdbc.update("insert into effect values (?)", effect);
            return effect;
        }
    }

    @Test
    void atomicReceiptAndRecovery() throws Exception {
        try (var pg = new IsolatedDatabase(source)) {
            initialize(pg);
            var store = new Store(pg.jdbc);
            var key = new Key("tester", "probe", "one");
            UUID effect;
            try (var context = registry(pg)) {
                var events = context.getBean(EventPublicationRepository.class);
                var journal = new CommandJournal(pg.manager, store, events, "probe", id -> id);
                assertThatThrownBy(() -> journal.execute(key, "A", store::write))
                        .isInstanceOf(IllegalTransactionStateException.class);
                pg.tx.executeWithoutResult(
                        tx -> {
                            journal.execute(key, "A", store::write);
                            tx.setRollbackOnly();
                        });
                for (var table : new String[] {"receipt", "effect", "event_publication"})
                    assertThat(
                                    pg.jdbc.queryForObject(
                                            "select count(*) from " + table, Integer.class))
                            .isZero();
                try (var pool = Executors.newFixedThreadPool(2)) {
                    java.util.concurrent.Callable<UUID> call =
                            () -> pg.tx.execute(tx -> journal.execute(key, "A", store::write));
                    var a = pool.submit(call);
                    var b = pool.submit(call);
                    effect = a.get(10, TimeUnit.SECONDS);
                    assertThat(b.get(10, TimeUnit.SECONDS)).isEqualTo(effect);
                }
                assertThatThrownBy(
                                () -> pg.tx.execute(tx -> journal.execute(key, "B", store::write)))
                        .isInstanceOf(CommandJournal.Conflict.class);
                store.authorized = false;
                assertThatThrownBy(
                                () -> pg.tx.execute(tx -> journal.execute(key, "A", store::write)))
                        .isInstanceOf(AccessDeniedException.class);
                assertThat(pg.jdbc.queryForList("select id from effect", UUID.class))
                        .containsExactly(effect);
            }
            try (var recovered = registry(pg)) {
                var events = recovered.getBean(EventPublicationRepository.class);
                var pending = events.findIncompletePublications();
                assertThat(pending).hasSize(1);
                var publication = pending.getFirst();
                assertThat(publication.getEvent()).isEqualTo(effect);
                for (int i = 0; i < 2; i++) {
                    pg.tx.executeWithoutResult(
                            tx ->
                                    pg.jdbc.update(
                                            "insert into consumed values (?) on conflict do nothing",
                                            publication.getEvent()));
                }
                assertThat(pg.jdbc.queryForList("select id from consumed", UUID.class))
                        .containsExactly(effect);
                events.markCompleted(publication.getIdentifier(), Instant.now());
                assertThat(events.findIncompletePublications()).isEmpty();
            }
        }
    }

    private static void initialize(IsolatedDatabase pg) {
        new ResourceDatabasePopulator(
                        new ClassPathResource(
                                "org/springframework/modulith/events/jdbc/schemas/v2/schema-postgresql.sql"))
                .execute(pg.db);
    }

    @Test
    void auditFailureRollsBackFlowableReceiptAndPublication() throws Exception {
        try (var pg = new IsolatedDatabase(source)) {
            initialize(pg);
            var store = new Store(pg.jdbc);
            pg.jdbc.execute("create table audit_probe(id int primary key)");
            var config = ProcessEngineSetup.configure(pg.db, pg.manager);
            config.setDatabaseSchemaUpdate("true");
            var engine = config.buildProcessEngine();
            try (AutoCloseable close = engine::close;
                    var context = registry(pg)) {
                engine.getRepositoryService()
                        .createDeployment()
                        .addString("probe.bpmn20.xml", FlowableTest.BPMN)
                        .deploy();
                engine.getRuntimeService().startProcessInstanceByKey("probe");
                var tasks = engine.getTaskService();
                var id = tasks.createTaskQuery().singleResult().getId();
                var events = context.getBean(EventPublicationRepository.class);
                var journal =
                        new CommandJournal(pg.manager, store, events, "probe", effect -> effect);
                var key = new Key("tester", "finish", "one");
                var guard =
                        new ProtectedTransaction.Protection() {
                            boolean failAudit = true;

                            public boolean lockAndRecheck() {
                                return store.authorized;
                            }

                            public void recordSuccess() {
                                pg.jdbc.update("insert into audit_probe values (1)");
                                if (failAudit)
                                    throw new IllegalStateException("injected audit failure");
                            }

                            public void recordDenial() {
                                throw new AssertionError("unexpected denial");
                            }
                        };
                var transaction = new ProtectedTransaction(pg.manager);
                Runnable finish =
                        () ->
                                transaction.execute(
                                        guard,
                                        () ->
                                                journal.execute(
                                                        key,
                                                        "A",
                                                        () -> {
                                                            tasks.complete(id);
                                                            FlowableTest.verifyTransaction(
                                                                    pg, engine);
                                                            return store.write();
                                                        }));
                assertThatThrownBy(finish::run).isInstanceOf(AuditUnavailable.class);
                assertThat(tasks.createTaskQuery().singleResult().getId()).isEqualTo(id);
                var tables = new String[] {"effect", "receipt", "event_publication", "audit_probe"};
                for (var table : tables)
                    assertThat(
                                    pg.jdbc.queryForObject(
                                            "select count(*) from " + table, Integer.class))
                            .as(table)
                            .isZero();
                guard.failAudit = false;
                finish.run();
                assertThat(tasks.createTaskQuery().count()).isZero();
                for (var table : tables)
                    assertThat(
                                    pg.jdbc.queryForObject(
                                            "select count(*) from " + table, Integer.class))
                            .as(table)
                            .isOne();
            }
        }
    }
}
