package io.craft;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

import static org.assertj.core.api.Assertions.assertThat;

class ModulesTest {
    @Test
    void verifyBoundaries() {
        var modules = ApplicationModules.of(CraftApplication.class);
        assertThat(modules.stream().filter(m -> m.getBasePackage().getName()
                .matches("io[.]craft[.](?!bootstrap$|shared$|orchestration$)[a-z]+"))).hasSize(20);
        modules.verify();
    }
}
