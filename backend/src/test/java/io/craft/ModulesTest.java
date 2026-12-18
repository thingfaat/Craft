package io.craft;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVRecord;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.ApplicationModule;
import org.springframework.modulith.core.ApplicationModules;

class ModulesTest {
    private static final Path DESIGN = Path.of("../docs/08-detailed-design/09-领域模型及模块依赖");
    private static final Set<String> TECH = Set.of("bootstrap", "shared", "orchestration");

    private static List<CSVRecord> read(String name) throws IOException {
        try (var reader = Files.newBufferedReader(DESIGN.resolve("DD-08.2-D-" + name + ".csv"));
                var csv = CSVFormat.DEFAULT.parse(reader)) {
            return csv.getRecords();
        }
    }

    @Test
    void verifyBoundaries() {
        ApplicationModules.of(CraftApplication.class).verify();
    }

    @Test
    void declarationsMatchMatrixAndCatalog() throws Exception {
        var matrix = read("20x20依赖矩阵");
        assertThat(matrix).hasSize(21);
        var names = new LinkedHashMap<String, String>();
        for (int i = 1; i <= 20; i++) {
            String id = "MOD-%02d".formatted(i);
            assertThat(matrix.get(0).get(i)).isEqualTo(id);
            var row = matrix.get(i);
            assertThat(row.size()).isEqualTo(21);
            assertThat(row.get(0)).matches(id + " [a-z]+");
            assertThat(row.get(i)).isEqualTo("—");
            names.put(id, row.get(0).split(" ")[1]);
        }
        var packages = new HashSet<>(TECH);
        packages.addAll(names.values());
        assertThat(packages).hasSize(23);
        var modules = ApplicationModules.of(CraftApplication.class);
        assertThat(modules.stream().map(m -> m.getBasePackage().getName()))
                .containsExactlyInAnyOrderElementsOf(
                        packages.stream().map(n -> "io.craft." + n).toList());

        var edges = read("静态依赖边目录");
        assertThat(edges).hasSize(114);
        var catalog = new HashMap<String, String>();
        for (var edge : edges.subList(1, edges.size())) {
            assertThat(edge.get(2)).isEqualTo(names.get(edge.get(1)));
            assertThat(edge.get(4)).isEqualTo(names.get(edge.get(3)));
            assertThat(edge.get(5)).isIn("Q", "QC", "QJ", "A", "B", "G", "I");
            String key = edge.get(2) + "->" + edge.get(4);
            assertThat(catalog).doesNotContainKey(key);
            catalog.put(key, edge.get(5));
        }
        var expected = new HashMap<String, String>();
        for (var row : matrix.subList(1, matrix.size())) {
            String caller = row.get(0).split(" ")[1];
            var allowed = new ArrayList<String>();
            for (int i = 1; i <= 20; i++) {
                var provider = names.get(matrix.getFirst().get(i));
                if (caller.equals(provider) || row.get(i).equals("X")) continue;
                expected.put(caller + "->" + provider, row.get(i));
                allowed.add(provider + " :: api");
            }
            var info = Class.forName("io.craft." + caller + ".package-info");
            var declaration = info.getAnnotation(ApplicationModule.class);
            assertThat(declaration).as(caller).isNotNull();
            assertThat(declaration.allowedDependencies())
                    .as(caller)
                    .containsExactlyInAnyOrderElementsOf(allowed);
            assertThat(
                            modules.getModuleByName(caller)
                                    .orElseThrow()
                                    .getNamedInterfaces()
                                    .getByName("api"))
                    .as(caller)
                    .isPresent();
        }
        assertThat(catalog).containsExactlyInAnyOrderEntriesOf(expected);
    }
}
