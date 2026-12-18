package io.craft.bootstrap;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.function.Supplier;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.SecurityContextLogoutHandler;
import org.springframework.security.web.context.SecurityContextHolderFilter;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestHandler;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.web.filter.OncePerRequestFilter;

@Configuration
class WebSecurity {
    interface SessionVerifier {
        boolean current(Authentication authentication);
    }

    // 未接入正式身份源前不启用框架默认用户。
    @Bean
    AuthenticationManager authenticationManager() {
        return request -> {
            throw new BadCredentialsException("Authentication unavailable");
        };
    }

    @Bean
    SecurityFilterChain filter(
            HttpSecurity http, ApiErrors errors, ObjectProvider<SessionVerifier> verifier)
            throws Exception {
        return configure(http, errors, verifier.getIfAvailable(() -> auth -> false))
                .authorizeHttpRequests(
                        requests ->
                                requests.requestMatchers(HttpMethod.GET, "/actuator/health")
                                        .permitAll()
                                        .anyRequest()
                                        .denyAll())
                .build();
    }

    static HttpSecurity configure(HttpSecurity http, ApiErrors errors, SessionVerifier verifier)
            throws Exception {
        var csrf = new HttpSessionCsrfTokenRepository();
        csrf.setHeaderName("X-CSRF-Token");
        return http.requestCache(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .sessionManagement(s -> s.sessionFixation(f -> f.changeSessionId()))
                .csrf(c -> c.csrfTokenRepository(csrf).csrfTokenRequestHandler(new HeaderToken()))
                .exceptionHandling(
                        e ->
                                e.authenticationEntryPoint((req, res, ex) -> errors.write(res, 401))
                                        .accessDeniedHandler(
                                                (req, res, ex) -> errors.write(res, 403)))
                .addFilterAfter(sessionCheck(verifier, errors), SecurityContextHolderFilter.class);
    }

    private static final class HeaderToken implements CsrfTokenRequestHandler {
        private final XorCsrfTokenRequestAttributeHandler delegate =
                new XorCsrfTokenRequestAttributeHandler();

        @Override
        public void handle(
                HttpServletRequest request,
                HttpServletResponse response,
                Supplier<CsrfToken> token) {
            delegate.handle(request, response, token);
        }

        @Override
        public String resolveCsrfTokenValue(HttpServletRequest request, CsrfToken token) {
            if (request.getHeader(token.getHeaderName()) == null) return null;
            return delegate.resolveCsrfTokenValue(request, token);
        }
    }

    private static OncePerRequestFilter sessionCheck(SessionVerifier verifier, ApiErrors errors) {
        return new OncePerRequestFilter() {
            @Override
            protected void doFilterInternal(
                    HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                    throws ServletException, IOException {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth != null) {
                    boolean current;
                    try {
                        current = auth.isAuthenticated() && verifier.current(auth);
                    } catch (RuntimeException unavailable) {
                        errors.write(response, 503);
                        return;
                    }
                    if (!current) {
                        new SecurityContextLogoutHandler().logout(request, response, auth);
                        errors.write(response, 401);
                        return;
                    }
                }
                chain.doFilter(request, response);
            }
        };
    }
}
