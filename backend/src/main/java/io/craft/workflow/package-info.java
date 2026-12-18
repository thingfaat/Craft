/** MOD-07 流程及审批 */
@org.springframework.modulith.ApplicationModule(
        allowedDependencies = {
            "baseline :: api",
            "access :: api",
            "configuration :: api",
            "audit :: api"
        })
package io.craft.workflow;
