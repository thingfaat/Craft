/** MOD-03 代码质量审查 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "baseline :: api",
            "organization :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "integration :: api",
            "execution :: api",
            "ai :: api",
            "audit :: api"
        })
package io.craft.review;
