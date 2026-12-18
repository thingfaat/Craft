package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.assertThat;

import com.zaxxer.hikari.HikariDataSource;
import java.sql.SQLException;
import java.util.UUID;
import javax.sql.DataSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** 限本机，池内所有连接只在本次随机 schema 上解析未限定表名。 */
final class IsolatedDatabase implements AutoCloseable {
    private final String schema = "wp00_" + UUID.randomUUID().toString().replace("-", "");
    private final JdbcTemplate admin;
    final HikariDataSource db = new HikariDataSource();
    final JdbcTemplate jdbc = new JdbcTemplate(db);
    final JdbcTransactionManager manager = new JdbcTransactionManager(db);
    final TransactionTemplate tx = new TransactionTemplate(manager);

    IsolatedDatabase(DataSource source) throws SQLException {
        var local = source.unwrap(HikariDataSource.class);
        try (var connection = source.getConnection()) {
            var metadata = connection.getMetaData();
            assertThat(metadata.getURL()).isEqualTo("jdbc:postgresql://127.0.0.1:5432/craft");
            assertThat(metadata.getUserName()).isEqualTo("root");
            assertThat(metadata.getDatabaseMajorVersion()).isEqualTo(18);
        }
        admin = new JdbcTemplate(source);
        admin.execute("create schema " + schema);
        try {
            db.setJdbcUrl("jdbc:postgresql://127.0.0.1:5432/craft?currentSchema=" + schema);
            db.setUsername(local.getUsername());
            db.setPassword(local.getPassword());
            db.setMaximumPoolSize(6);
            assertThat(jdbc.queryForObject("select current_schema()", String.class))
                    .isEqualTo(schema);
        } catch (RuntimeException | Error e) {
            close();
            throw e;
        }
    }

    @Override
    public void close() {
        db.close();
        admin.execute("drop schema " + schema + " cascade");
        assertThat(admin.queryForObject("select to_regnamespace(?)::text", String.class, schema))
                .isNull();
    }
}
