/** MOD-06 管理分析 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "requirement :: api",
            "work :: api",
            "review :: api",
            "release :: api",
            "production :: api",
            "workflow :: api",
            "quality :: api",
            "baseline :: api",
            "risk :: api",
            "collaboration :: api",
            "organization :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "integration :: api",
            "execution :: api",
            "ai :: api",
            "audit :: api"
        })
package io.craft.insight;
