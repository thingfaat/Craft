package io.craft.execution.infrastructure;

import java.time.Instant;
import java.util.Properties;
import javax.sql.DataSource;
import org.quartz.*;
import org.springframework.scheduling.quartz.SchedulerFactoryBean;

/** Quartz 只提交调度意图，执行资源由独立 Worker 持有。 */
@DisallowConcurrentExecution
public final class IntentTrigger implements Job {
    @FunctionalInterface
    public interface Sink {
        void enqueue(TriggerKey key, Instant scheduled);
    }

    public static SchedulerFactoryBean scheduler(DataSource db, Sink sink) {
        var factory = new SchedulerFactoryBean();
        factory.setDataSource(db);
        factory.setAutoStartup(false);
        factory.setWaitForJobsToCompleteOnShutdown(true);
        factory.setSchedulerContextAsMap(java.util.Map.of("intentSink", sink));
        var properties = new Properties();
        properties.setProperty(
                "org.quartz.jobStore.driverDelegateClass",
                "org.quartz.impl.jdbcjobstore.PostgreSQLDelegate");
        properties.setProperty("org.quartz.jobStore.useProperties", "true");
        factory.setQuartzProperties(properties);
        return factory;
    }

    @Override
    public void execute(JobExecutionContext context) throws JobExecutionException {
        try {
            var sink = (Sink) context.getScheduler().getContext().get("intentSink");
            sink.enqueue(context.getTrigger().getKey(), context.getScheduledFireTime().toInstant());
        } catch (SchedulerException | RuntimeException failure) {
            throw new JobExecutionException(failure, false);
        }
    }
}
