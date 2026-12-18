/** MOD-08 质量控制 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "baseline :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "audit :: api"
        })
package io.craft.quality;
