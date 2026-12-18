/** MOD-02 任务及资源 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "workflow :: api",
            "quality :: api",
            "baseline :: api",
            "organization :: api",
            "access :: api",
            "configuration :: api",
            "content :: api",
            "execution :: api",
            "audit :: api"
        })
package io.craft.work;
