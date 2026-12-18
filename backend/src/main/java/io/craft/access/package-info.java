/** MOD-13 安全授权 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {"organization :: api", "audit :: api"})
package io.craft.access;
