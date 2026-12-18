package io.craft;

import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;
import static org.assertj.core.api.Assertions.assertThat;

import com.tngtech.archunit.core.domain.*;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import java.util.*;
import org.junit.jupiter.api.Test;

class ArchitectureTest {
    private static final Set<String> TECH = Set.of("shared", "bootstrap", "orchestration");
    private static final Set<String> LAYERS =
            Set.of("api", "application", "domain", "interfaces", "infrastructure");

    @Test
    void productionBoundaries() {
        var classes =
                new ClassFileImporter()
                        .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
                        .importPackages("io.craft");
        assertThat(classes).isNotEmpty();
        slices().matching("io.craft.(*)..").should().beFreeOfCycles().check(classes);
        assertThat(violations(classes, "io.craft.")).isEmpty();
    }

    @Test
    void rejectCycleAndForbiddenDependenciesButAllowPublicQuery() {
        var classes = new ClassFileImporter().importPackages("fixtures");
        var cycles =
                slices().matching("fixtures.(*)..").should().beFreeOfCycles().evaluate(classes);
        assertThat(cycles.hasViolation()).isTrue();
        var errors = violations(classes, "fixtures.");
        assertThat(errors)
                .containsKeys(
                        "cross-internal",
                        "mapper",
                        "domain-layer",
                        "domain-tech",
                        "business-to-tech",
                        "shared",
                        "composition");
        assertThat(errors.values())
                .flatExtracting(list -> list)
                .noneMatch(s -> s.startsWith("fixtures.work.application.UseCase ->"));
    }

    private static Map<String, List<String>> violations(JavaClasses classes, String root) {
        var errors = new TreeMap<String, List<String>>();
        for (var source : classes) {
            var from = Location.of(source, root);
            if (from.module.isEmpty()) {
                if (!source.getName().equals(CraftApplication.class.getName()))
                    errors.computeIfAbsent("root", k -> new ArrayList<>()).add(source.getName());
                continue;
            }
            if (!TECH.contains(from.module)
                    && !LAYERS.contains(from.layer)
                    && !source.getName().endsWith(".package-info"))
                errors.computeIfAbsent("layer", k -> new ArrayList<>()).add(source.getName());
            for (var dependency : source.getDirectDependenciesFromSelf()) {
                var target = dependency.getTargetClass();
                var to = Location.of(target, root);
                var rules = new ArrayList<String>();
                boolean business = !TECH.contains(from.module);
                boolean cross = !from.module.equals(to.module);
                boolean mapper =
                        !to.module.isEmpty()
                                && (target.getSimpleName().endsWith("Mapper")
                                        || (target.getPackageName() + ".").contains(".mapper.")
                                        || target.isAnnotatedWith(
                                                "org.apache.ibatis.annotations.Mapper"));
                if (mapper && (cross || !from.layer.equals("infrastructure"))) rules.add("mapper");
                if (to.module.isEmpty()) {
                    String name = target.getName();
                    boolean technical =
                            name.startsWith("org.springframework.")
                                    || name.startsWith("org.apache.ibatis.")
                                    || name.startsWith("org.flowable.")
                                    || name.startsWith("java.sql.")
                                    || name.startsWith("javax.sql.")
                                    || name.startsWith("java.net.http.")
                                    || name.startsWith("jakarta.servlet.");
                    if (technical && from.layer.equals("domain")) rules.add("domain-tech");
                    if (technical
                            && from.layer.equals("api")
                            && !name.startsWith("org.springframework.modulith."))
                        rules.add("api-tech");
                } else if (!to.module.equals("shared")) {
                    if (from.module.equals("shared")) rules.add("shared");
                    if (business && TECH.contains(to.module)) rules.add("business-to-tech");
                    if (from.module.equals("orchestration") && cross && !to.layer.equals("api"))
                        rules.add("composition");
                    if (business && cross && !to.layer.equals("api")) rules.add("cross-internal");
                    if (from.layer.equals("domain") && (cross || !to.layer.equals("domain")))
                        rules.add("domain-layer");
                    if (from.layer.equals("api") && (cross || !to.layer.equals("api")))
                        rules.add("api-layer");
                    if (from.layer.equals("interfaces")
                            && !Set.of("interfaces", "application", "api").contains(to.layer))
                        rules.add("interfaces-layer");
                    if (from.layer.equals("application")
                            && Set.of("interfaces", "infrastructure").contains(to.layer))
                        rules.add("application-layer");
                }
                for (String rule : rules)
                    errors.computeIfAbsent(rule, k -> new ArrayList<>())
                            .add(source.getName() + " -> " + target.getName());
            }
        }
        return errors;
    }

    private record Location(String module, String layer) {
        static Location of(JavaClass type, String root) {
            String pkg = type.getPackageName();
            if (!pkg.startsWith(root)) return new Location("", "");
            String[] parts = pkg.substring(root.length()).split("[.]", 3);
            return new Location(parts[0], parts.length > 1 ? parts[1] : "");
        }
    }
}
