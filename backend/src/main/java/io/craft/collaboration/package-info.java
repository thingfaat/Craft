/** MOD-11 待办及通知 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.collaboration;
