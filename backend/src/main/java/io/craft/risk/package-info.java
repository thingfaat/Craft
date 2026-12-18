/** MOD-10 风险治理 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "content :: api",
            "audit :: api"
        })
package io.craft.risk;
