package io.craft.bootstrap;

import static org.assertj.core.api.Assertions.assertThat;

import io.craft.shared.ApiResponse;
import io.craft.shared.AuditUnavailable;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.core.annotation.Order;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class SessionSecurityTest {
    @TestConfiguration(proxyBeanMethods = false)
    @RestController
    static class Probe {
        record Identity(String name, int generation) implements java.io.Serializable {}

        volatile boolean unavailable;
        final AtomicInteger generation = new AtomicInteger();
        final AtomicInteger writes = new AtomicInteger();

        @Bean
        @Order(1)
        SecurityFilterChain probeChain(HttpSecurity http, ApiErrors errors) throws Exception {
            return WebSecurity.configure(
                            http.securityMatcher("/probe/**"),
                            errors,
                            auth -> {
                                if (unavailable) throw new IllegalStateException("secret-fixture");
                                return auth.getPrincipal() instanceof Identity actor
                                        && actor.generation() == revision(actor.name());
                            })
                    .authenticationManager(
                            input -> {
                                if (!List.of("tester", "other").contains(input.getName())
                                        || !"simulated".equals(input.getCredentials()))
                                    throw new BadCredentialsException("Invalid credentials");
                                return UsernamePasswordAuthenticationToken.authenticated(
                                        new Identity(input.getName(), revision(input.getName())),
                                        null,
                                        List.of(new SimpleGrantedAuthority("WRITE")));
                            })
                    .formLogin(
                            f ->
                                    f.loginProcessingUrl("/probe/login")
                                            .successHandler((req, res, auth) -> res.setStatus(204))
                                            .failureHandler(
                                                    (req, res, ex) -> errors.write(res, 401)))
                    .authorizeHttpRequests(
                            r ->
                                    r.requestMatchers("/probe/token", "/probe/login")
                                            .permitAll()
                                            .requestMatchers("/probe/admin")
                                            .hasAuthority("ADMIN")
                                            .anyRequest()
                                            .hasAuthority("WRITE"))
                    .build();
        }

        int revision(String name) {
            return name.equals("tester") ? generation.get() : 0;
        }

        @GetMapping("/probe/token")
        String token(CsrfToken token) {
            return token.getToken();
        }

        @PostMapping("/probe/write")
        ApiResponse<Integer> write() {
            return ApiResponse.ok(writes.incrementAndGet());
        }

        @GetMapping("/probe/error")
        void fail(@RequestParam int kind) {
            var cause =
                    new IllegalStateException(
                            "secret-fixture SELECT credential FROM private_table");
            if (kind == 1) throw new AuditUnavailable(cause);
            throw cause;
        }
    }

    @Value("${local.server.port}")
    int port;

    @Autowired Probe probe;
    private final HttpClient client = HttpClient.newHttpClient();
    private String cookie;

    private HttpResponse<String> send(String path, String form, String token, int expected)
            throws Exception {
        var request =
                HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/probe/" + path))
                        .header("X-Trace-Id", "untrusted");
        if (cookie != null) request.header("Cookie", cookie);
        if (form != null)
            request.header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(form));
        if (token != null) request.header("X-CSRF-Token", token);
        var response = client.send(request.build(), HttpResponse.BodyHandlers.ofString());
        assertThat(response.statusCode()).as(path).isEqualTo(expected);
        var trace = response.headers().firstValue("X-Trace-Id").orElseThrow();
        assertThat(trace).matches("[0-9a-f-]{36}");
        if (expected >= 400 || path.equals("write"))
            assertThat(response.body())
                    .contains(trace)
                    .doesNotContain(
                            "secret-fixture",
                            "private_table",
                            "untrusted",
                            "Exception",
                            "simulated");
        response.headers()
                .firstValue("set-cookie")
                .ifPresent(
                        header -> {
                            assertThat(header)
                                    .containsIgnoringCase("HttpOnly")
                                    .containsIgnoringCase("SameSite=Strict");
                            cookie = header.split(";")[0];
                        });
        return response;
    }

    private String login() throws Exception {
        return login("tester");
    }

    private String login(String name) throws Exception {
        String before = send("token", null, null, 200).body();
        String oldCookie = cookie;
        assertThat(oldCookie).isNotBlank();
        send("login", "username=" + name + "&password=simulated", before, 204);
        assertThat(cookie).isNotEqualTo(oldCookie);
        send("write", "", before, 403);
        return send("token", null, null, 200).body();
    }

    @Test
    void csrfAuthorizationIsolationAndRevocation() throws Exception {
        int before = probe.writes.get();
        send("admin", null, null, 401);
        send("login", "username=tester&password=simulated", null, 403);
        String csrf = login();
        assertThat(send("admin", null, null, 403).body()).contains("ACCESS_ACTION_DENIED");
        send("write", "", null, 403);
        send("write", "", "invalid", 403);
        send("write", "_csrf=" + csrf, null, 403);
        assertThat(probe.writes.get()).isEqualTo(before);
        assertThat(send("write", "", csrf, 200).body()).contains("\"code\":\"OK\"");
        String first = cookie;
        cookie = null;
        String secondToken = login();
        send("write", "", csrf, 403);
        probe.generation.incrementAndGet();
        send("write", "", secondToken, 401);
        cookie = first;
        send("write", "", csrf, 401);
        assertThat(probe.writes.get()).isEqualTo(before + 1);
    }

    @Test
    void verifierFailureBlocksWritesAndRevocationIsScoped() throws Exception {
        int before = probe.writes.get();
        String token = login("other");
        probe.unavailable = true;
        try {
            send("write", "", token, 503);
        } finally {
            probe.unavailable = false;
        }
        assertThat(probe.writes.get()).isEqualTo(before);
        probe.generation.incrementAndGet();
        send("write", "", token, 200);
    }

    @Test
    void authenticationFailureAndSafeErrors() throws Exception {
        var token = send("token", null, null, 200).body();
        send("login", "username=tester&password=wrong", token, 401);
        login();
        assertThat(send("error?kind=secret-fixture", null, null, 400).body())
                .contains("COMMON_INVALID_REQUEST");
        assertThat(send("error?kind=0", null, null, 500).body())
                .contains("COMMON_INTERNAL_ERROR", "RECONCILE_FIRST");
        assertThat(send("error?kind=1", null, null, 503).body())
                .contains("COMMON_SERVICE_UNAVAILABLE", "RECONCILE_FIRST");
    }
}
