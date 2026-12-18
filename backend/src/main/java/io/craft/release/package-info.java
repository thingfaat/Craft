/** MOD-04 版本投产 */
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
package io.craft.release;
