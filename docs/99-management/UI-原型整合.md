# 2026-12-20 前端原型整合与技术基线调整

- 版本：本轮整合记录，未分配正式决策编号。
- 确认人：用户；确认日期：2026-12-20。
- 依据：用户提出将 DeepSeek 原型整合到前端；助手明确提出方案 A（改用 shadcn-vue、迁入 frontend、保留公共能力、隔离模拟、工程检查和文档同步），用户回复“开始整合”。
- 变更来源：本地 HEAD `ba81827`；原型 `craft-ui-prototype/` 保留原始代码、追踪与验收证据，不删除、不覆写。本次不涉及历史正式批次包叠加或远端操作。

## 技术调整

| 项目 | 变更前 | 当前确认 |
| --- | --- | --- |
| 通用组件 | CR-UI-001，Element Plus 为一期唯一默认 | shadcn-vue（Reka UI） + Tailwind CSS + 自有业务组件；保留 Element Plus 既有验证适配，不新增 Element Plus 业务页面 |
| 原型 | 独立工程 | 按用户指定的 14 个业务模块拆分，开发与验证模式默认进入工作台 |
| 状态及传输 | Pinia、Vue Query、统一 HTTP | 继续保留，原型本地 store 仅合成数据，无正式业务 API 调用；后续按源合同替换 |
| 运行边界 | 普通构建仅健康检查 | 保持；旧工程验证路径可直接访问，生产制品不含模拟工作空间 |

原型使用同一套合成数据、页面和交互，原参考 dashboard 示例与未使用图表包装不迁入。统一入口和路由，普通构建只注册使用 shadcn-vue 的健康检查与兜底跳转；开发/verification 的旧路径保留历史 Element Plus 回归。既有 AD-Q-015、DD-Q-281 编号、原决策表、DD-Q-296～311 待确认状态保持不变。

## 2026-12-20 统一工程结构

用户要求撤销过渡目录，按业务模块组织前端。以 [main.ts](../../frontend/src/main.ts) 和 [App.vue](../../frontend/src/App.vue) 统一挂载，复用一个 Pinia、Vue Query 客户端和 [Router](../../frontend/src/router/index.ts)。[工作空间路由](../../frontend/src/router/workspace.ts) 同时注册业务页面和旧验证路径。布局归 layouts，基础控件归 components/ui，跨业务组件归 components/shared。旧 Element Plus 控件仅留在工程验证范围。

[模拟数据适配](../../frontend/src/mocks/install.ts) 只在开发与 verification 模式装配。通过 [useWorkspaceData](../../frontend/src/composables/useWorkspaceData.ts) 注入，沿用原模拟存储键。当前注入类型仍从模拟 Store 推导，接入真实服务前需按各业务合同拆分。未新增后端依赖或实际授权。

## 研发与验收边界

仅 DD09-WP-00/G1 内的前端工程整合。G2 的角色、状态机、API、权限、事务及测试合同不因迁移补齐，G3 业务授权仍缺失，605 个 HTTP 接口保持 BLOCKED。不建立真实业务连接，不执行 DDL、后端测试、部署或生产操作。

追踪：[当前产品规格](../06-product/12-生命周期工作空间及AI原型完整规格.md)、[49 菜单迁移](../06-product/matrices/PD-生命周期-49项原菜单迁移.csv)、[138 视图](../06-product/matrices/PD-生命周期-138项原业务视图承接.csv)、[508 动作](../06-product/matrices/PD-生命周期-508项原动作定位.csv)、[829 项当前需求](../06-product/matrices/PD-生命周期-829项需求产品承接.csv)、[原型候选验收](../../craft-ui-prototype/docs/acceptance-T01-T32.md)、[部分实现与遗留](../../craft-ui-prototype/docs/gaps-and-partial.md)。迁移不把分类覆盖或既有模拟测试视为真实业务验收。

## 本轮工程验证

参见[本轮工程验证记录](../10-testing/prototype-integration.md)。不继承原型仓库历史结果作为本轮结果。
