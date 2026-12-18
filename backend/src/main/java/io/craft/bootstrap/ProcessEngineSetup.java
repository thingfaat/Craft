package io.craft.bootstrap;

import java.util.Map;
import javax.sql.DataSource;
import org.flowable.spring.SpringProcessEngineConfiguration;
import org.springframework.transaction.PlatformTransactionManager;

/** 显式装配，应用启动不建表、不部署流程、不启动异步推进。 */
final class ProcessEngineSetup {
    private ProcessEngineSetup() {}

    static SpringProcessEngineConfiguration configure(
            DataSource db, PlatformTransactionManager manager) {
        var config = new SpringProcessEngineConfiguration();
        config.setDataSource(db);
        config.setTransactionManager(manager);
        config.setDatabaseSchemaUpdate("false");
        config.setAsyncExecutorActivate(false);
        config.setAsyncHistoryExecutorActivate(false);
        config.setDisableIdmEngine(true);
        config.setDisableEventRegistry(true);
        config.setBeans(Map.of());
        return config;
    }
}
