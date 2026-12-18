package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
import javax.sql.DataSource;
import org.flowable.engine.ProcessEngine;
import org.flowable.engine.impl.util.CommandContextUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class FlowableTest {
    @Autowired DataSource source;

    static final String BPMN =
            """
        <definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" targetNamespace="urn:craft:probe">
          <process id="probe" isExecutable="true">
            <startEvent id="start"/>
            <sequenceFlow id="enter" sourceRef="start" targetRef="wait"/>
            <userTask id="wait" name="probe"/>
            <sequenceFlow id="leave" sourceRef="wait" targetRef="end"/>
            <endEvent id="end"/>
          </process>
        </definitions>
        """;

    static void verifyTransaction(IsolatedDatabase pg, ProcessEngine engine) {
        String sql = "select pg_backend_pid()::text || ':' || txid_current()";
        String actual =
                engine.getManagementService()
                        .executeCommand(
                                context -> {
                                    var connection =
                                            CommandContextUtil.getDbSqlSession(context)
                                                    .getSqlSession()
                                                    .getConnection();
                                    try (var statement = connection.createStatement();
                                            var result = statement.executeQuery(sql)) {
                                        result.next();
                                        return result.getString(1);
                                    } catch (SQLException failure) {
                                        throw new IllegalStateException(failure);
                                    }
                                });
        assertThat(actual).isEqualTo(pg.jdbc.queryForObject(sql, String.class));
    }

    @Test
    void samePhysicalTransactionAndRecovery() throws Exception {
        try (var pg = new IsolatedDatabase(source)) {
            pg.jdbc.execute("create table effect_probe(id int primary key)");
            var config = ProcessEngineSetup.configure(pg.db, pg.manager);
            config.setDatabaseSchemaUpdate("true");
            var initial = config.buildProcessEngine();
            try (AutoCloseable close = initial::close) {
                initial.getRepositoryService()
                        .createDeployment()
                        .addString("probe.bpmn20.xml", BPMN)
                        .deploy();
                pg.tx.executeWithoutResult(
                        tx -> {
                            initial.getRuntimeService().startProcessInstanceByKey("probe");
                            verifyTransaction(pg, initial);
                        });
            }
            var engine = ProcessEngineSetup.configure(pg.db, pg.manager).buildProcessEngine();
            try (AutoCloseable close = engine::close) {
                var tasks = engine.getTaskService();
                var id = tasks.createTaskQuery().singleResult().getId();
                Runnable complete =
                        () ->
                                pg.tx.executeWithoutResult(
                                        tx -> {
                                            pg.jdbc.update("insert into effect_probe values (1)");
                                            tasks.complete(id);
                                            verifyTransaction(pg, engine);
                                        });
                assertThatThrownBy(
                                () ->
                                        pg.tx.executeWithoutResult(
                                                tx -> {
                                                    complete.run();
                                                    throw new IllegalStateException(
                                                            "probe rollback");
                                                }))
                        .isInstanceOf(IllegalStateException.class)
                        .hasMessage("probe rollback");
                assertThat(tasks.createTaskQuery().singleResult().getId()).isEqualTo(id);
                assertThat(
                                pg.jdbc.queryForObject(
                                        "select count(*) from effect_probe", Integer.class))
                        .isZero();
                complete.run();
                assertThat(tasks.createTaskQuery().count()).isZero();
                assertThat(
                                pg.jdbc.queryForObject(
                                        "select count(*) from effect_probe", Integer.class))
                        .isOne();
            }
        }
    }
}
