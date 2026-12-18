/** MOD-05 生产治理 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "workflow :: api",
            "quality :: api",
            "baseline :: api",
            "organization :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "integration :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.production;
