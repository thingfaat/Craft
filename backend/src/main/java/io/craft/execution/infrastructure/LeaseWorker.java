package io.craft.execution.infrastructure;

import java.util.Optional;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.function.BooleanSupplier;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionTemplate;

/** 单项任务。仅已证明未产生效果的尝试可重试。 */
public final class LeaseWorker {
    public record Lease(long id, String owner, long epoch) {}

    public enum Result {
        SUCCEEDED,
        RETRYABLE_FAILED,
        FAILED,
        UNKNOWN
    }

    public interface Queue {
        Optional<Lease> claim(String owner);

        boolean beginAttempt(Lease lease);

        boolean renew(Lease lease);

        boolean finish(Lease lease, Result result);
    }

    public interface Handler {
        Result run(Lease lease, BooleanSupplier heartbeat);
    }

    private final Queue queue;
    private final TransactionTemplate tx;

    public LeaseWorker(PlatformTransactionManager manager, Queue queue) {
        this.queue = queue;
        this.tx = new TransactionTemplate(manager);
    }

    /** 队列饱和时拒绝提交，不在请求或调度线程执行。由调用方关闭。 */
    public static ThreadPoolExecutor pool(int threads, int capacity) {
        return new ThreadPoolExecutor(
                threads,
                threads,
                0,
                TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(capacity),
                Thread.ofPlatform().name("craft-worker-", 0).factory(),
                new ThreadPoolExecutor.AbortPolicy());
    }

    public boolean runOnce(String owner, Handler handler) {
        if (TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Worker requires a transaction-free entry");
        var next = tx.execute(status -> queue.claim(owner));
        if (next.isEmpty()) return false;
        var lease = next.get();
        if (!tx.execute(status -> queue.beginAttempt(lease)))
            throw new IllegalStateException("Lease lost");
        Result result;
        try {
            result =
                    java.util.Objects.requireNonNull(
                            handler.run(lease, () -> tx.execute(status -> queue.renew(lease))));
        } catch (RuntimeException failure) {
            finish(lease, Result.UNKNOWN);
            throw failure;
        }
        finish(lease, result);
        return true;
    }

    private void finish(Lease lease, Result result) {
        if (!tx.execute(status -> queue.finish(lease, result)))
            throw new IllegalStateException("Lease lost");
    }
}
