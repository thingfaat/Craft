package io.craft;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
import java.util.UUID;
import javax.sql.DataSource;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Options;
import org.apache.ibatis.annotations.Select;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.FlywayException;
import org.flywaydb.core.api.configuration.FluentConfiguration;
import org.flywaydb.core.api.exception.FlywayValidateException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mybatis.spring.SqlSessionTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class PostgresTest {
    @Autowired DataSource db;
    @Autowired TransactionTemplate transactions;
    @Autowired JdbcTemplate jdbc;
    @Autowired SqlSessionTemplate mybatis;

    @BeforeEach
    void requireLocalDatabase() throws SQLException {
        try (var connection = db.getConnection()) {
            var metadata = connection.getMetaData();
            assertThat(metadata.getURL()).isEqualTo("jdbc:postgresql://127.0.0.1:5432/craft");
            assertThat(metadata.getUserName()).isEqualTo("root");
            assertThat(metadata.getDatabaseMajorVersion()).isEqualTo(18);
        }
    }

    // 仅在 CREATE 成功后取得清理权。名称完全由程序生成，不接受外部标识符。
    private class ProbeSchema implements AutoCloseable {
        final String name = "wp00_" + UUID.randomUUID().toString().replace("-", "");

        ProbeSchema() {
            jdbc.execute("create schema " + name);
        }

        FluentConfiguration migration(String... locations) {
            return Flyway.configure()
                    .dataSource(db)
                    .schemas(name)
                    .createSchemas(false)
                    .cleanDisabled(true)
                    .validateMigrationNaming(true)
                    .locations(locations);
        }

        void verifyHistory() {
            assertThat(
                            jdbc.queryForObject(
                                    "select count(*) from " + name + ".flyway_schema_history",
                                    Integer.class))
                    .isEqualTo(2);
            assertThat(
                            jdbc.queryForList(
                                    "select version from "
                                            + name
                                            + ".flyway_schema_history where success and checksum is not null order by installed_rank",
                                    String.class))
                    .containsExactly("1", "2");
        }

        @Override
        public void close() {
            jdbc.execute("drop schema " + name + " cascade");
            assertThat(jdbc.queryForObject("select to_regnamespace(?)::text", String.class, name))
                    .isNull();
        }
    }

    @Test
    void upgradePreservesExistingRows() {
        try (var schema = new ProbeSchema()) {
            var initial = schema.migration("classpath:probe").target("1").load();
            assertThat(initial.migrate().migrationsExecuted).isOne();
            String table = schema.name + ".migration_probe";
            jdbc.update("insert into " + table + " values (?)", 42);
            var upgrade = schema.migration("classpath:probe").load();
            assertThat(upgrade.migrate().migrationsExecuted).isOne();
            schema.verifyHistory();
            assertThat(jdbc.queryForList("select id from " + table, Integer.class))
                    .containsExactly(42);
        }
    }

    @Test
    void migrationHistoryAndChecksum() {
        try (var schema = new ProbeSchema()) {
            var flyway = schema.migration("classpath:probe").load();
            assertThat(flyway.migrate().migrationsExecuted).isEqualTo(2);
            flyway.validate();
            assertThat(flyway.migrate().migrationsExecuted).isZero();
            schema.verifyHistory();
            // 只扰动临时历史，保留原脚本。
            assertThat(
                            jdbc.update(
                                    "update "
                                            + schema.name
                                            + ".flyway_schema_history set checksum = ~checksum where version = '2'"))
                    .isOne();
            assertThatThrownBy(flyway::validate)
                    .isInstanceOf(FlywayValidateException.class)
                    .hasMessageContaining("checksum mismatch");
        }
    }

    @Test
    void failedMigrationRollsBackDdlAndHistory() {
        try (var schema = new ProbeSchema()) {
            var flyway = schema.migration("classpath:probe").load();
            flyway.migrate();
            var broken = schema.migration("classpath:probe", "classpath:probe-failure").load();
            assertThatThrownBy(broken::migrate)
                    .isInstanceOf(FlywayException.class)
                    .rootCause()
                    .isInstanceOfSatisfying(
                            SQLException.class,
                            e -> assertThat(e.getSQLState()).isEqualTo("23505"));
            assertThat(
                            jdbc.queryForObject(
                                    "select to_regclass(?)::text",
                                    String.class,
                                    schema.name + ".rollback_probe"))
                    .isNull();
            schema.verifyHistory();
            flyway.validate();
            assertThat(flyway.migrate().migrationsExecuted).isZero();
        }
    }

    static class Probe {
        Long id;
        final String key;

        Probe(String key) {
            this.key = key;
        }
    }

    interface ProbeMapper {
        @Insert("insert into identity_probe(probe_key) values (#{key})")
        @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
        int insert(Probe probe);

        @Select("select pg_backend_pid()")
        int sessionId();
    }

    private void bindSchema(ProbeSchema schema) {
        jdbc.execute("set local search_path to pg_catalog, " + schema.name + ", pg_temp");
    }

    @Test
    void mapperSharesTransactionAndOtherSessionSeesOnlyCommittedRows() throws SQLException {
        if (!mybatis.getConfiguration().hasMapper(ProbeMapper.class)) {
            mybatis.getConfiguration().addMapper(ProbeMapper.class);
        }
        var mapper = mybatis.getMapper(ProbeMapper.class);
        try (var schema = new ProbeSchema();
                var observer = db.getConnection()) {
            schema.migration("classpath:probe").load().migrate();
            var table = schema.name + ".identity_probe";
            var committed = new Probe("committed");
            try (var query = observer.prepareStatement("select id from " + table)) {
                transactions.executeWithoutResult(
                        tx -> {
                            bindSchema(schema);
                            assertThat(mapper.sessionId())
                                    .isEqualTo(
                                            jdbc.queryForObject(
                                                    "select pg_backend_pid()", Integer.class));
                            assertThat(mapper.insert(committed)).isOne();
                            assertThat(committed.id).isPositive();
                            assertThat(jdbc.queryForObject("select id from " + table, Long.class))
                                    .isEqualTo(committed.id);
                            try (var rows = query.executeQuery()) {
                                assertThat(rows.next()).isFalse();
                            } catch (SQLException e) {
                                throw new IllegalStateException(e);
                            }
                        });
                try (var rows = query.executeQuery()) {
                    assertThat(rows.next()).isTrue();
                    assertThat(rows.getLong(1)).isEqualTo(committed.id);
                    assertThat(rows.next()).isFalse();
                }
            }
            transactions.executeWithoutResult(
                    tx -> {
                        bindSchema(schema);
                        assertThat(mapper.insert(new Probe("rollback"))).isOne();
                        tx.setRollbackOnly();
                    });
            assertThatThrownBy(
                            () ->
                                    transactions.executeWithoutResult(
                                            tx -> {
                                                bindSchema(schema);
                                                mapper.insert(new Probe("before-conflict"));
                                                mapper.insert(new Probe(committed.key));
                                            }))
                    .isInstanceOf(DuplicateKeyException.class);
            assertThat(jdbc.queryForList("select probe_key from " + table, String.class))
                    .containsExactly(committed.key);
        }
    }
}
