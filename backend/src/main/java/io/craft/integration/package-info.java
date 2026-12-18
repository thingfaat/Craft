/** MOD-16 外部集成 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "content :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.integration;
