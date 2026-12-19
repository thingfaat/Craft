package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.*;

import java.nio.file.Path;
import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.springframework.core.io.support.ResourcePropertySource;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.mock.env.MockPropertySource;

class EnvironmentGuardTest {
    @Test
    void templatesAreIsolated() throws Exception {
        for (var name : new String[] {"integration", "intranet", "production"}) {
            var env = new MockEnvironment();
            var file = Path.of("../deploy/environments", name + ".properties");
            env.getPropertySources().addLast(new ResourcePropertySource(file.toUri().toString()));
            var prefix = "CRAFT_" + name.toUpperCase(Locale.ROOT) + "_DB_";
            env.setProperty(prefix + "URL", "jdbc:postgresql://" + name + ".invalid/craft");
            env.setProperty(prefix + "USER", name);
            env.setProperty(prefix + "PASSWORD", java.util.UUID.randomUUID().toString());
            env.setProperty("server.servlet.session.cookie.secure", "true");
            env.setProperty("spring.flyway.enabled", "false");
            env.setProperty("spring.sql.init.mode", "never");
            env.setProperty("management.endpoints.web.exposure.include", "health");
            env.setProperty("management.endpoint.health.show-details", "never");
            EnvironmentGuard.check(env);
            env.setProperty("spring.flyway.enabled", "true");
            rejects(env);
            env.setProperty("spring.flyway.enabled", "false");
            env.setProperty("spring.datasource.url", "jdbc:postgresql://127.0.0.1:5432/craft");
            rejects(env);
            env.setProperty("spring.datasource.url", env.getRequiredProperty(prefix + "URL"));
            env.getPropertySources().addFirst(new MockPropertySource("file [.env]"));
            rejects(env);
        }
    }

    @Test
    void rejectUnknownMixedAndRemoteLocal() {
        var env = new MockEnvironment();
        rejects(env);
        env.setActiveProfiles("local", "production");
        rejects(env);
        env.setActiveProfiles("local");
        env.setProperty("spring.datasource.url", "jdbc:postgresql://remote.invalid/craft");
        rejects(env);
        env.setProperty("spring.datasource.url", "jdbc:postgresql://127.0.0.1:5432/craft");
        EnvironmentGuard.check(env);
    }

    private void rejects(MockEnvironment env) {
        assertThatThrownBy(() -> EnvironmentGuard.check(env))
                .isInstanceOf(IllegalStateException.class);
    }
}
