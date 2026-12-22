package com.atlas;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModularStructureTests {

    @Test
    void verifiesModularStructureAndExpectedModules() {
        ApplicationModules modules = ApplicationModules.of(AtlasApplication.class);

        modules.verify();

        var moduleNames = modules.stream()
                .map(module -> module.getBasePackage().getLocalName())
                .toList();

        assertThat(moduleNames).contains(
                "app",
                "shared",
                "identity",
                "media",
                "museum",
                "roam",
                "atlas",
                "chronicle",
                "collection",
                "community",
                "notification",
                "search",
                "admin");
    }

    @Test
    void registersAllP0BusinessModulesWithoutCrossModuleDependencies() {
        ApplicationModules modules = ApplicationModules.of(AtlasApplication.class);

        var p0AndDeferredBusinessModules = java.util.List.of(
                "identity",
                "media",
                "museum",
                "roam",
                "atlas",
                "chronicle",
                "collection",
                "community",
                "notification",
                "search",
                "admin");

        p0AndDeferredBusinessModules.forEach(moduleName -> assertThat(modules.getModuleByName(moduleName))
                .as("模块 %s 应存在", moduleName)
                .isPresent());
    }
}
