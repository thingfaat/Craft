/** MOD-01 需求管理 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "workflow :: api",
            "quality :: api",
            "baseline :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "integration :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.requirement;
