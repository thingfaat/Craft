# WP-00 工程验证

## 2026-12-18 第一批工程规范及架构检查

用户授权在个人 Mac 上继续 DD09-WP-00。基于 `8953ccd` 和本地未提交改动，对应 [DD09-ENG-01、02、08](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 的本地部分。沿用下述初始化工具版本，复跑步骤见[工程说明](../09-development/README.md)。

| 检查 | 本机证据 |
|---|---|
| 模块声明与真实结构 | ModulesTest 2 项通过。Modulith 校验及模块名集合、20 个 api 命名接口、20×20 矩阵、113 条边和声明比对通过 |
| 静态依赖与负例 | ArchitectureTest 2 项通过。生产类检查通过，独立样例触发循环、跨域内部引用、Mapper、领域层反向引用与 JDBC 依赖、业务依赖组合层、shared 引用业务、组合层引用内部实现。合法查询样例通过 |
| 前端 | 冻结锁文件安装、ESLint、Prettier、2 项 Vitest、类型检查及生产构建通过。额外从标准输入送入含未使用变量及显式 any 的 Vue 样例，命中两条规则并以 1 退出 |
| 集成与构建 | LocalInfrastructureTest 3 项通过，覆盖本地 PostgreSQL 18、事务、MyBatis、Flyway 和 HTTP。后端共 7 项，失败、错误、跳过均为 0。Spotless 检查 55 个 Java 文件通过，打包 JAR 不含测试样例及探针 SQL |
| 冒烟 | scripts/smoke.sh 直连 8080、Vite 首页及代理健康检查通过 |
| AI 约束 | [项目检查流程](../../skills/craft-engineering-check/SKILL.md) 通过 quick_validate 结构检查，未安装到全局环境 |

首轮全量检查时 Docker Desktop 未运行，3 项本机集成测试因 5432 拒绝连接报错。启动原 middleware 中的 postgres18 后容器健康，工作区重新执行 `scripts/check.sh` 全部通过。

另在本机新建临时目录，按 Git 已跟踪及未忽略的新增文件清单复制前后端、脚本、编辑器配置及两张设计 CSV，排除 target、node_modules、dist 和本机 .env。通过 CRAFT_MIDDLEWARE_ENV 指向原本机配置，复用 Maven 与 pnpm 缓存，重新执行 `scripts/check.sh`，后端 7 项、前端 2 项、构建及冒烟均通过。全新 Git 检出、无缓存新机及 CI 仍待验证。

检查仅针对工程层。包级允许方向不能证明具体调用方法、SQL 写入归属、事务内外行为及运行时授权合规。待业务实现后按 MG-01～08 及方法白名单逐项验证。保留原候选测试及遗留状态。

## 2026-12-17 工程初始化

2026-12-17，个人 Mac，基于 759e3f9 及本地未提交改动。仅使用技术探针。复跑方法见[工程启动说明](../09-development/README.md)。

| 验证 | 本机结果 |
|---|---|
| JDK 21.0.13、Maven Wrapper 3.9.10、Boot 4.0.6 | verify 打包成功，已缓存环境下离线 verify 复跑成功 |
| Modulith 2.0.5 | 20 个领域包计数与结构校验通过，声明 113 条静态依赖。实际跨域调用及负例未覆盖 |
| PostgreSQL 18.7、MyBatis Starter 4.0.0、Flyway | 唯一约束、MyBatis 查询、Spring 事务提交及回滚、隔离迁移、校验与重复迁移通过 |
| HTTP | 健康检查返回 UP 且无组件明细，环境和未开放路径均返回 403 |
| Node 22.23.1、pnpm 11.11.0、Vite 8.4.4、Element Plus 2.14.9 | 锁文件安装、2 项 Vitest、vue-tsc、生产构建通过 |
| scripts/smoke.sh | JAR 连接真实本地库，Vite 首页及代理检查通过，临时服务已停止 |

后端共 4 项通过。首次手动 MyBatis 会话测试中回滚后仍有额外记录，改用 Spring TransactionTemplate 并在事务外查询验证。探针保留在测试资源中，不发布业务 DDL。

以上不计入 716 项业务及专项候选测试。Flowable 同事务、权限撤销、并发恢复、浏览器交互、全环境 CI、离线新机复现、许可证及制品审查待验证。参阅[测试设计](../08-detailed-design/14-测试设计/README.md)。
