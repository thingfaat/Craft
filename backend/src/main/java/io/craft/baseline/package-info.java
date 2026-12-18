/** MOD-09 基线管理 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "content :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.baseline;
