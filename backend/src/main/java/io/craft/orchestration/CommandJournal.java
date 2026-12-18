package io.craft.orchestration;

import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.function.Supplier;
import org.springframework.modulith.events.core.EventPublicationRepository;
import org.springframework.modulith.events.core.PublicationTargetIdentifier;
import org.springframework.modulith.events.core.TargetEventPublication;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

/** 仅用于本地同步命令。键作用域和摘要由受信任的用例构造，外部未知效果不走此路径。 */
public final class CommandJournal {
    public record Key(String subject, String action, String token) {}

    public record Receipt(String digest, UUID effect) {}

    public interface Store {
        void lockAndAuthorize(Key key);

        boolean reserve(Key key, String digest);

        Receipt applied(Key key);

        void complete(Key key, UUID effect);
    }

    public static final class Conflict extends RuntimeException {}

    private final TransactionTemplate mandatory;
    private final Store store;
    private final Function<UUID, ?> eventFactory;
    private final EventPublicationRepository events;
    private final PublicationTargetIdentifier target;

    public CommandJournal(
            PlatformTransactionManager manager,
            Store store,
            EventPublicationRepository events,
            String listener,
            Function<UUID, ?> eventFactory) {
        this.eventFactory = eventFactory;
        mandatory = new TransactionTemplate(manager);
        mandatory.setPropagationBehavior(TransactionDefinition.PROPAGATION_MANDATORY);
        this.store = store;
        this.events = events;
        this.target = PublicationTargetIdentifier.of(listener);
    }

    public UUID execute(Key key, String digest, Supplier<UUID> apply) {
        return mandatory.execute(
                status -> {
                    store.lockAndAuthorize(key);
                    if (!store.reserve(key, digest)) {
                        var previous = store.applied(key);
                        if (!previous.digest().equals(digest)) throw new Conflict();
                        return Objects.requireNonNull(previous.effect());
                    }
                    UUID effect = Objects.requireNonNull(apply.get());
                    store.complete(key, effect);
                    events.create(TargetEventPublication.of(eventFactory.apply(effect), target));
                    return effect;
                });
    }
}
