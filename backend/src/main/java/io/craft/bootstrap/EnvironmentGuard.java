package io.craft.bootstrap;

import java.util.Locale;
import java.util.Set;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.ConfigurableEnvironment;

/** 在初始化数据源之前拒绝混用个人配置和其他环境。 */
public final class EnvironmentGuard
        implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext context) {
        check(context.getEnvironment());
    }

    static void check(ConfigurableEnvironment env) {
        var profiles = env.getActiveProfiles();
        if (profiles.length == 0) profiles = env.getDefaultProfiles();
        require(profiles.length == 1);
        var profile = profiles[0];
        require(Set.of("local", "integration", "intranet", "production").contains(profile));
        var url = env.getProperty("spring.datasource.url", "");
        if (profile.equals("local")) {
            require(url.equals("jdbc:postgresql://127.0.0.1:5432/craft"));
            return;
        }
        for (var source : env.getPropertySources()) require(!source.getName().contains(".env"));
        var prefix = "CRAFT_" + profile.toUpperCase(Locale.ROOT) + "_DB_";
        require(
                url.startsWith("jdbc:postgresql://")
                        && url.equals(env.getProperty(prefix + "URL")));
        require(!url.matches("(?i).*//(localhost|127[.][^/:]+|\\[::1\\])[:/].*"));
        for (var key : Set.of("username", "password")) {
            var value = env.getProperty("spring.datasource." + key, "");
            require(
                    !value.isBlank()
                            && value.equals(
                                    env.getProperty(
                                            prefix
                                                    + (key.equals("username")
                                                            ? "USER"
                                                            : "PASSWORD"))));
        }
        require(env.getProperty("server.servlet.session.cookie.secure", Boolean.class, false));
        require(!env.getProperty("spring.flyway.enabled", Boolean.class, true));
        require("never".equals(env.getProperty("spring.sql.init.mode")));
        require("health".equals(env.getProperty("management.endpoints.web.exposure.include")));
        require("never".equals(env.getProperty("management.endpoint.health.show-details")));
    }

    private static void require(boolean valid) {
        if (!valid) throw new IllegalStateException("环境未明确或配置隔离校验失败");
    }
}
