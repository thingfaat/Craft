/** MOD-20 数据交换 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "access :: api",
            "configuration :: api",
            "content :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.exchange;
