package io.craft.shared;

public final class AuditUnavailable extends RuntimeException {
    public AuditUnavailable(Throwable cause) {
        super("Required audit unavailable", cause);
    }
}
