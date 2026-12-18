package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.*;

import io.craft.content.infrastructure.LocalContentStore;
import io.craft.integration.infrastructure.OutboundAttempt;
import java.io.*;
import java.nio.file.*;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AdapterTest {
    @Autowired TransactionTemplate tx;

    @Test
    void storageRejectsOversizeMissingCorruptAndLinkedContent(@TempDir Path dir) throws Exception {
        var store = new LocalContentStore(dir, 4);
        byte[] data = {1, 2, 3, 4};
        var ref = store.store(new ByteArrayInputStream(data));
        assertThat(ref.sha256())
                .isEqualTo("9f64a747e1b97f131fabb6b447296c9b6f0201e79fb3c5356e6c77e89b6a806a");
        assertThat(store.open(ref).readAllBytes()).isEqualTo(data);
        assertThatThrownBy(() -> store.store(new ByteArrayInputStream(new byte[5])))
                .isInstanceOf(IOException.class);
        var path = dir.resolve(ref.id().toString());
        try (var files = Files.list(dir)) {
            assertThat(files.toList()).containsExactly(path);
        }
        Files.write(path, new byte[4]);
        assertThatThrownBy(() -> store.open(ref)).isInstanceOf(IOException.class);
        Files.delete(path);
        assertThatThrownBy(() -> store.open(ref)).isInstanceOf(IOException.class);
        Files.createSymbolicLink(path, Files.write(dir.resolve("other"), data));
        assertThatThrownBy(() -> store.open(ref)).isInstanceOf(IOException.class);
    }

    @Test
    void prohibitsIoWithinTransaction(@TempDir Path dir) throws Exception {
        var store = new LocalContentStore(dir, 4);
        tx.executeWithoutResult(
                status -> {
                    assertThatThrownBy(() -> store.store(InputStream.nullInputStream()))
                            .isInstanceOf(IllegalStateException.class);
                    assertThatThrownBy(
                                    () ->
                                            OutboundAttempt.send(
                                                    UUID.randomUUID(),
                                                    key -> fail("unexpected send")))
                            .isInstanceOf(IllegalStateException.class);
                });
    }

    @Test
    void simulationCannotConfirmRealEffectOrRetryLostReply() {
        var sends = new AtomicInteger();
        var intent = UUID.randomUUID();
        assertThat(
                        OutboundAttempt.send(
                                intent,
                                key -> {
                                    assertThat(key).isEqualTo(intent);
                                    return OutboundAttempt.Observation.SIMULATED;
                                }))
                .isEqualTo(OutboundAttempt.Observation.SIMULATED);
        assertThat(
                        OutboundAttempt.send(
                                intent,
                                key -> {
                                    sends.incrementAndGet();
                                    throw new IOException("lost reply");
                                }))
                .isEqualTo(OutboundAttempt.Observation.UNKNOWN);
        assertThat(sends.get()).isOne();
    }
}
