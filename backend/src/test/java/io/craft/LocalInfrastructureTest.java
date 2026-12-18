package io.craft;

import static org.assertj.core.api.Assertions.*;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LocalInfrastructureTest {
    @Value("${local.server.port}")
    int port;

    @Test
    void exposesOnlyHealth() throws Exception {
        var client = HttpClient.newHttpClient();
        var base = "http://127.0.0.1:" + port;
        for (var path :
                new String[] {
                    "/actuator/health", "/actuator/env", "/api/unknown", "/probe/token", "/login"
                }) {
            var response =
                    client.send(
                            HttpRequest.newBuilder(URI.create(base + path)).build(),
                            HttpResponse.BodyHandlers.ofString());
            if (path.endsWith("/health")) {
                assertThat(response.statusCode()).isEqualTo(200);
                assertThat(response.body()).contains("UP").doesNotContain("components");
            } else {
                assertThat(response.statusCode()).isEqualTo(401);
                assertThat(response.body())
                        .contains(
                                "COMMON_UNAUTHENTICATED",
                                response.headers().firstValue("X-Trace-Id").orElseThrow());
            }
        }
    }
}
