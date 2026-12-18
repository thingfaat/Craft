/** MOD-17 后台执行 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {"access :: api", "audit :: api"})
package io.craft.execution;
