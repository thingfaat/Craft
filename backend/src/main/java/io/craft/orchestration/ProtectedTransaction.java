package io.craft.orchestration;

import io.craft.shared.AuditUnavailable;
import java.util.function.Supplier;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

/** 由具体用例提供受保护的授权重读及审计适配器，不从请求接收授权结论。 */
@Component
public final class ProtectedTransaction {
    public interface Protection {
        boolean lockAndRecheck();

        void recordSuccess();

        void recordDenial();
    }

    private final TransactionTemplate required;
    private final TransactionTemplate independent;

    public ProtectedTransaction(PlatformTransactionManager manager) {
        required = new TransactionTemplate(manager);
        independent = new TransactionTemplate(manager);
        independent.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public <T> T execute(Protection protection, Supplier<T> action) {
        try {
            return required.execute(
                    status -> {
                        if (!protection.lockAndRecheck())
                            throw new AccessDeniedException("Access denied");
                        T result = action.get();
                        audit(protection::recordSuccess);
                        return result;
                    });
        } catch (AccessDeniedException denied) {
            audit(() -> independent.executeWithoutResult(status -> protection.recordDenial()));
            throw denied;
        }
    }

    private static void audit(Runnable write) {
        try {
            write.run();
        } catch (RuntimeException failure) {
            throw new AuditUnavailable(failure);
        }
    }
}
