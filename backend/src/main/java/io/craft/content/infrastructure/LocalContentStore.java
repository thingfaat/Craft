package io.craft.content.infrastructure;

import static java.nio.file.LinkOption.NOFOLLOW_LINKS;

import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.UUID;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/** 个人环境的小文件适配器，根目录由部署方独占，调用者不提供存储路径。 */
public final class LocalContentStore {
    public record Ref(UUID id, int length, String sha256) {}

    private final Path root;
    private final int limit;

    public LocalContentStore(Path root, int limit) throws IOException {
        if (limit <= 0 || limit == Integer.MAX_VALUE || !Files.isDirectory(root, NOFOLLOW_LINKS))
            throw new IllegalArgumentException("Invalid storage configuration");
        this.root = root.toRealPath();
        this.limit = limit;
    }

    public Ref store(InputStream input) throws IOException {
        outsideTransaction();
        var content = input.readNBytes(limit + 1);
        if (content.length > limit) throw new IOException("Content exceeds limit");
        var ref = new Ref(UUID.randomUUID(), content.length, digest(content));
        var pending = Files.createTempFile(root, "upload-", ".part");
        try {
            Files.write(pending, content, NOFOLLOW_LINKS, StandardOpenOption.WRITE);
            checked(pending, ref);
            Files.move(pending, root.resolve(ref.id().toString()), StandardCopyOption.ATOMIC_MOVE);
            return ref;
        } finally {
            Files.deleteIfExists(pending);
        }
    }

    public InputStream open(Ref ref) throws IOException {
        outsideTransaction();
        return new ByteArrayInputStream(checked(root.resolve(ref.id().toString()), ref));
    }

    private byte[] checked(Path path, Ref ref) throws IOException {
        if (!Files.isRegularFile(path, NOFOLLOW_LINKS)) throw new IOException("Missing content");
        try (var input = Files.newInputStream(path, NOFOLLOW_LINKS)) {
            var actual = input.readNBytes(limit + 1);
            if (actual.length > limit
                    || actual.length != ref.length()
                    || !digest(actual).equals(ref.sha256()))
                throw new IOException("Content integrity check failed");
            return actual;
        }
    }

    private static String digest(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private static void outsideTransaction() {
        if (TransactionSynchronizationManager.isActualTransactionActive())
            throw new IllegalStateException("File IO inside transaction");
    }
}
