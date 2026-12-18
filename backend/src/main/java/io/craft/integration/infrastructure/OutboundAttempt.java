package io.craft.integration.infrastructure;

import java.io.IOException;
import java.util.UUID;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** 单次传输边界。只记录传输观察，不输出正式业务成功或授权结论。 */
public final class OutboundAttempt {
    public enum Observation {
        SIMULATED,
        UNKNOWN
    }

    public interface Transport {
        Observation send(UUID intent) throws IOException, InterruptedException;
    }

    private OutboundAttempt() {}

    public static Observation send(UUID intent, Transport transport) {
        if (TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("Outbound IO inside transaction");
        try {
            return java.util.Objects.requireNonNull(transport.send(intent));
        } catch (InterruptedException interrupted) {
            Thread.currentThread().interrupt();
            return Observation.UNKNOWN;
        } catch (IOException uncertain) {
            return Observation.UNKNOWN;
        }
    }
}
