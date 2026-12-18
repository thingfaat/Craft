/** MOD-18 AI能力 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "content :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.ai;
