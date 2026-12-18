package io.craft;

import static org.assertj.core.api.Assertions.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;
import javax.sql.DataSource;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.session.SqlSessionFactory;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mybatis.spring.SqlSessionTemplate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LocalInfrastructureTest {
    @Autowired DataSource db;
    @Autowired SqlSessionFactory sessions;

    @Value("${local.server.port}")
    int port;

    @BeforeEach
    void requireLocalDatabase() throws Exception {
        try (var connection = db.getConnection()) {
            assertThat(connection.getMetaData().getURL())
                    .isEqualTo("jdbc:postgresql://127.0.0.1:5432/craft");
            assertThat(connection.getMetaData().getUserName()).isEqualTo("root");
        }
    }

    @Test
    void exposesOnlyHealth() throws Exception {
        var client = HttpClient.newHttpClient();
        var base = "http://127.0.0.1:" + port;
        for (var path : new String[] {"/actuator/health", "/actuator/env", "/api/unknown"}) {
            var response =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + path)).build(),
                            HttpResponse.BodyHandlers.ofString());
            if (path.endsWith("/health")) {
                assertThat(response.statusCode()).isEqualTo(200);
                assertThat(response.body()).contains("UP").doesNotContain("components");
            } else {
                assertThat(response.statusCode()).isEqualTo(403);
            }
        }
    }

    @Autowired TransactionTemplate transactions;
    @Autowired JdbcTemplate jdbc;
    @Autowired SqlSessionTemplate mybatis;

    interface ProbeMapper {
        @Select("select count(*) from pg_temp.wp00_probe")
        int count();
    }

    @Test
    void postgresTransactions() {
        sessions.getConfiguration().addMapper(ProbeMapper.class);
        var mapper = mybatis.getMapper(ProbeMapper.class);
        transactions.executeWithoutResult(
                tx -> {
                    jdbc.execute(
                            "create temporary table wp00_probe (id int primary key) on commit drop");
                    jdbc.update("insert into pg_temp.wp00_probe values (1)");
                    assertThat(mapper.count()).isOne();
                    assertThatThrownBy(
                                    () -> jdbc.update("insert into pg_temp.wp00_probe values (1)"))
                            .isInstanceOf(DuplicateKeyException.class);
                    tx.setRollbackOnly();
                });
        transactions.executeWithoutResult(
                tx -> {
                    jdbc.execute(
                            "create temporary table wp00_probe (id int primary key) on commit drop");
                    jdbc.update("insert into pg_temp.wp00_probe values (2)");
                    assertThat(mapper.count()).isOne();
                });
    }

    @Test
    void isolatedFlywayMigration() throws Exception {
        String schema = "wp00_" + UUID.randomUUID().toString().replace("-", "");
        try (var conn = db.getConnection();
                var stmt = conn.createStatement()) {
            assertThat(conn.getMetaData().getURL())
                    .isEqualTo("jdbc:postgresql://127.0.0.1:5432/craft");
            assertThat(conn.getMetaData().getDatabaseMajorVersion()).isEqualTo(18);
            stmt.execute("create schema " + schema);
            try {
                var flyway =
                        Flyway.configure()
                                .dataSource(db)
                                .schemas(schema)
                                .createSchemas(false)
                                .locations("classpath:probe")
                                .load();
                assertThat(flyway.migrate().migrationsExecuted).isOne();
                flyway.validate();
                String insert = "insert into " + schema + ".migration_probe values (?)";
                transactions.executeWithoutResult(tx -> jdbc.update(insert, 1));
                transactions.executeWithoutResult(
                        tx -> {
                            jdbc.update(insert, 2);
                            tx.setRollbackOnly();
                        });
                assertThat(
                                jdbc.queryForList(
                                        "select id from " + schema + ".migration_probe",
                                        Integer.class))
                        .containsExactly(1);
                assertThat(flyway.migrate().migrationsExecuted).isZero();
            } finally {
                stmt.execute("drop schema " + schema + " cascade");
            }
        }
    }
}
