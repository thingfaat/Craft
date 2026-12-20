# 工程验证与业务验收准备

## 2026-12-20 前端原型整合

[本轮工程验证记录](prototype-integration.md)：统一工程结构复测 pnpm check、19 项测试、普通及 verification 构建与普通制品隔离通过；依赖供应链元数据检查及浏览器监听受运行沙箱限制，未完成。以下既有工程证据对应各自历史基线，不自动承继为本轮通过。

## WP-19 首切片

[三批复核与 G2 结论](wp19-sys-aud-003-baseline-review.md) · [联合验收设计](../08-detailed-design/14-测试设计/SYS-AUD-003-联合验收.md)。本轮 G2 未通过，业务场景均未执行。

[依赖兼容性复核与 G2 再评审](wp19-sys-aud-003-reassessment.md)已完成，维持阻断。

[上轮 G2 准入评审](wp19-sys-aud-003-g2-review.md)已完成三项设计的跨模块复核，结论为 G2 不通过，G3 未授权。

[SYS-AUD-003 验收证据清单与合同复核](wp19-sys-aud-003.md)仅完成文档核对，业务场景均未执行。已补充[专项复核](../09-development/wp19-sys-aud-003-blockers.md)的授权错绑、回执、引用循环、重复追加和嵌套事务取证分支。以下 WP-00 记录仅证明工程检查结果。

## 2026-12-19 WP-00 干净检出复验

第七批本地提交 `a28fcad0b3287799e70192ded488cdeb47eb88ca`。按用户授权在同一台个人 Mac 上用 `git clone --no-local --single-branch --no-tags` 从本地仓库独立检出。核对 HEAD，初始无 backend/.env、backend/target 和 frontend/node_modules。通过 CRAFT_MIDDLEWARE_ENV 引用检出目录外的本机配置。执行[完整 CI](../../scripts/ci.sh)，启用离线构建和隔离恢复。检出前后以 Git 状态检查工作区，复验后无跟踪变动或未忽略新增文件。

| 证据 | 实测 |
|---|---|
| 工具与安装 | Temurin 21.0.13、Maven 3.9.10、Node 22.23.1、pnpm 11.11.0。冻结安装复用 336 个包，下载 0。peer 检查通过 |
| 工程检查 | 12 个技能、治理 2 项、交付 3 项及准入索引检查通过。锁文件完整性条目 372 |
| 前端 | ESLint、Prettier、类型、正式及验证构建通过。Vitest 15 项通过。Chrome 146.0.7680.165 完成 11 组，记录错误 0。验证构建仍有大分块警告 |
| 后端 | Maven clean verify 成功，26 项通过，失败、错误、跳过均为 0。Spotless 75 文件。JAR 探针隔离通过 |
| 联通与恢复 | JAR、PostgreSQL 和 Vite 代理 UP。健康摘要及匿名拒绝探针通过。无网络容器 PostgreSQL 18.7 逻辑恢复通过，保留 UNKNOWN |
| 交付 | JAR 131 个库、前端 336 个组件，均提取到许可声明。复查包内逐文件摘要、HEAD 及检出源码指纹均一致 |

本机忽略目录 `output/delivery/wp00-a28fcad/` 留存 ci.log、result.json、sbom.json、验证包和 SHA256SUMS。验证包 SHA-256 为 `7d93688253f966f79f697d4b56640104b210317b21fe887ca4b0dc6e824c8d2c`。会话恢复后原进程退出码无法取回，依据日志末尾的封包结果、独立摘要核验及干净状态复核各步骤。证据仅对应上述提交，不含后续文档。EGV-01 补齐同机干净检出证据，独立节点、出口禁网及正式环境仍待验证。见[准出报告](wp00-review.md)。

## 2026-12-19 第七批项目 Skills 与 AI 研发约束

基于第六批提交 `e7067fa` 和本地 ENG-08 工作树，按用户授权实施。参阅[准出复核](wp00-review.md)、[准入清单](../09-development/admission.md)和[复跑说明](../09-development/README.md#项目-skills-与审查)。

四步分别运行 `scripts/delivery/build.sh`，每步均通过前端 15 项测试、类型检查和正式构建，后端 6 项环境与架构测试、JAR 打包和组件清单生成。重复回归不累计。日志位于本机 output/delivery/eng08-1.log 至 eng08-4.log。

| 步骤 | 额外核验 |
|---|---|
| 协作规范 | 根目录、backend、frontend、docs 四层规范存在，差异检查通过 |
| 项目技能 | AD-09 规划 11 项及已有工程检查共 12 项通过 skill-creator 的 quick_validate.py 和本机引用检查 |
| 授权与评审 | 使用本轮基线运行路径核查。两项治理单测覆盖路径负例、差异层合并、无效基线与非祖先失败。自动规则不判断用户授权真伪 |
| 全面复核 | 20 包逐包比对 FR、NFR、HTTP 数量，113 条依赖对照 DD-08.2-D，605 个接口 ID、模块和阻断状态对照 DD-08.5-F。内存副本分别改写 HTTP 阻断、依赖提供方和测试未执行状态，三项均拒绝，原表未改 |

在个人 Mac 使用 JDK 21.0.13、Maven 3.9.10、Node 22.23.1、pnpm 11.11.0、Chrome 和 PostgreSQL 18.7。全量 `CRAFT_OFFLINE=1 CRAFT_RECOVERY=1 scripts/check.sh` 退出码 0。治理 2 项、交付 3 项、Vitest 15 项、Chrome 11 组、后端 26 项通过，后端失败、错误和跳过均为 0。Spotless 检查 75 个文件。健康与代理、SBOM、隔离恢复和包核验通过。全量日志为本机 output/delivery/eng08-full.log。文档同步后重新封装，最终包以同目录 SHA256SUMS 为准。

## 2026-12-19 第六批工程交付与综合验证

依据用户授权在第五批提交 `f94c98e` 上开展 DD09-ENG-07。个人 Mac 使用 JDK 21、Maven Wrapper 3.9.10、Node 22.23.1、pnpm 11.11.0、Python 3.9.6、Chrome 146.0.7680.165 和 PostgreSQL 18.7。见[操作说明](../09-development/delivery.md)。每步均构建后端 JAR 和正式前端，测试范围重叠，数量不累加。

| 小批次 | 验证结果 | 证据范围 |
|---|---|---|
| 环境与 CI 入口 | 后端 7 项通过 | 三套非个人模板使用模拟变量，验证混合环境、自动迁移、个人配置及错误数据库地址拦截。本机实际启动。CI 拒绝非干净工作区 |
| 依赖及离线构建 | 后端 6 项、前端 15 项通过 | 372 个锁文件完整性条目，peer 检查通过，JAR 131 个库及 pnpm 336 个本机组件均提取到许可声明 |
| 验证包及监控 | 后端 6 项、前端 15 项、脚本 3 项通过 | 对照外层摘要及包内清单，篡改负例通过。健康摘要 UP，metrics、env 未登录均为 401 |
| 升级及恢复 | 后端 9 项通过 | Flyway V1 至 V2 保留原数据，校验和扰动及失败迁移回滚，模拟出站结果不明不重发。无网络容器内逻辑备份恢复到另一库，记录、序列、旧结构、文件摘要和 UNKNOWN 状态复核通过 |

全量 `CRAFT_OFFLINE=1 CRAFT_RECOVERY=1 scripts/check.sh` 退出码 0。Python 3 项、Vitest 15 项、Chrome 11 组及 Maven 26 项通过，后端无失败、错误或跳过，Spotless 75 个文件通过。JAR 探针隔离、代理冒烟、监控、组件清单、恢复和验证包核验通过。本机 output/delivery 下保留 env.log、deps.log、bundle2.log、upgrade.log、full.log 与校验文件。仅保存摘要及工程证据，不上传本机文件。

复测记录：第五批本机 dependencies.json 为 pnpm 缓存访问错误，不能作为依赖树证据。此次用可读缓存重新导出并校验实际树，区分未安装的平台可选依赖。最初直接匹配压缩二进制触发误报，改为检查 JAR 内应用资源。监控起初拒绝健康分组，按实际响应仅允许状态及 liveness、readiness 分组，继续拒绝额外详情。

### 工程底座准入核对

按 [DD-09-D](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 和 [AD-10B](../07-architecture/10B-架构验证及技术验证计划.md) 对照本机证据，不修改原候选或批准状态。

| 范围 | 已有证据 | 剩余条件 |
|---|---|---|
| ENG-01、07，EGV-01、02、06、11，TV-15、16 | 预热缓存离线构建、依赖及秘密规则、验证包 | 新提交在干净 CI 节点实跑、网络出口隔离及缺缓存负例、依赖冲突负例、稳定版本、来源与漏洞库核查、许可兼容性和签名 |
| ENG-02、08，EGV-03、12 | 模块约束、非法依赖负例及已有工程检查技能 | 逐方法白名单及动态访问复核，按 ENG-08 补齐 AI 授权、审查、证据和越界阻断演练 |
| ENG-03、05、07，EGV-08～10，TV-14 | 真实 PG 测试迁移、引擎和任务探针、模拟数据恢复 | 第三方正式结构升级、实际旧包切换、跨存储一致性、恢复外部对账、PITR 与 RPO/RTO 实测 |
| ENG-04～07，EGV-04、05、07 | 环境模板、技术权限探针、模拟适配和 UI 交互 | 其他三环境实测，真实身份、撤权和审计、任务及文件存储、专业组件维护与性能、AI 资源隔离、监控告警接入 |

WP-00 维持 G1。后续实际用例按 G2 逐项核对原需求、资格、动作、状态、字段及错误、并发事务、幂等、合法调用与验收。相关决定和依赖齐备后另行取得 G3 授权。DD-Q-296～311 仍待确认，605 项 HTTP 继续阻断，716 项候选不计为已执行。

## 2026-12-19 第五批前端公共基础能力

第四批提交 `d0327d4` 后，按用户授权分六步验证 DD09-ENG-06。个人 Mac 使用 Node 22.23.1、pnpm 11.11.0、Google Chrome 146.0.7680.165 和本机 PostgreSQL。[复跑方法及入口](../09-development/README.md#前端公共基础能力)和[工程检查脚本](../../scripts/check.sh)可重现检查。各步运行 pnpm check，含规范、单测、类型及正式构建，数量包含前一步回归。

| 步骤 | Vitest 通过 | 构建与检查重点 |
|---|---:|---|
| 启动和目录 | 3 | PD-02 和 DD-08.5-B 的 49 项候选逐行一致 |
| HTTP 与会话 | 14 | 错误分类、202、超时、写请求保护、缓存隔离及过期响应 |
| 样式和组件配置 | 14 | 中文配置、Token、Element Plus 按需样式及 Tailwind 构建 |
| 空间与导航 | 15 | 增加专用验证构建，检查分空间标签及原标签返回 |
| 通用组件 | 15 | 双构建，模拟表格、表单、异常和权限投影 |
| 专业组件 | 15 | 双构建及 Chrome 操作，覆盖五类按需视图 |

全量 scripts/check.sh 通过。前端 15 项，Chrome 11 组操作，脚本记录错误 0 项。后端 clean verify 24 项，失败、错误、跳过均为 0，Spotless 检查 73 个 Java 文件，JAR 探针隔离及 PostgreSQL、Vite 代理冒烟通过。另在无 node_modules 的临时副本中使用本机已预热的 pnpm store，离线锁定安装、pnpm check 和验证构建均通过。沙箱独立空缓存缺少 icons-vue，首次离线使用前需准备完整缓存。

### 浏览器证据与限制

[浏览器脚本](../../frontend/tests/browser.mjs)覆盖宽度 1440、1000 和 390 像素。验证菜单折叠、空间隔离、列表返回、单标签面包屑、抽屉、输入保留与焦点返回、失败重试、只读和撤权后切换标签，以及主题与组件主色一致。ECharts 自动改写无障碍描述，改为定位图表容器。Element Plus 开关的隐藏输入无法点击，改为操作可见开关。两处均已复测。截图、轨迹和采样保存在本机 output/playwright 的 PNG 与 result.json，复跑会覆盖同名文件。

| 模拟场景 | DOM 节点 | JS 堆采样（MiB） |
|---|---:|---:|
| M09-01 ECharts 图表 | 611 | 20.7 |
| M03-03 ECharts 甘特展示 | 608 | 33.5 |
| M03-01 万行虚拟列表 | 630 | 48.0 |
| M10-03 Vue Flow 画布 | 571 | 63.0 |
| M06-03 Monaco 只读 Diff | 704 | 30.6 |

以上为同一页面连续切换、伸缩时的单次采样，受缓存及垃圾回收影响，不能作为性能验收。dist 共 5 个文件，原始 220.0 kB，逐文件 gzip 合计 73.5 kB。dist-verify 共 19 个文件，原始 4801.9 kB，逐文件 gzip 合计 1299.2 kB。验证构建的 DiffView JS 约 2789 kB，gzip 约 715 kB，触发 Vite 体积警告。已按需加载，普通构建未包含模拟外壳和专业视图。

### 依赖及后续核对

本机依赖来自 npm 镜像 registry.npmmirror.com，版本及完整性见[锁文件](../../frontend/pnpm-lock.yaml)，本次 SHA-256 为 `548c321d4d88328f5909fcd3a998484e9f366319e29581f64aa60996dee99af9`。在 frontend 运行 `pnpm list --depth Infinity --json` 可重建本机 dependencies.json。以下仅摘录直接依赖的包声明，传递依赖、许可及供应链仍需专项审查。

- MIT · `@element-plus/icons-vue@2.3.2`、`@tanstack/vue-query@5.108.7`、`@vue-flow/core@1.48.2`、`element-plus@2.14.9`、`monaco-editor@0.58.0`、`pinia@3.0.4`、`vue@3.5.47`、`vue-router@5.7.1`、`@eslint/js@9.39.5`、`@tailwindcss/vite@4.3.5`、`@types/node@22.20.8`、`@vitejs/plugin-vue@6.1.1`、`eslint@9.39.4`、`eslint-plugin-vue@10.13.0`、`prettier@3.10.3`、`tailwindcss@4.3.5`、`typescript-eslint@8.76.0`、`vite@8.4.4`、`vitest@4.1.12`、`vue-eslint-parser@10.5.1`、`vue-tsc@3.4.1`
- Apache-2.0 · `echarts@6.1.0`、`playwright@1.66.0`、`typescript@5.9.3`

当前 @vue-flow/core 有弃用提示，替代包 @xyflow/vue 拉取时连接重置，本次保留锁定版本验证，后续需确认维护路线并复测。甘特仅验证展示，流程和差异视图未验证业务编辑。未接入真实身份、业务授权、业务数据或写接口。138 项工作空间契约未逐项验收，605 项 HTTP 继续阻断，DD-Q-296～311 仍待确认。本次工程回归不计入 716 项候选验收，未关闭 CR-UI-001 专项遗留或 G1。

## 2026-12-19 第四批流程引擎及后台任务

用户授权第三批提交后分批实施 DD09-ENG-05。基于 `74b3194` 及本地未提交改动，使用个人 Mac 与本机 PostgreSQL 18.7 验证。各步均单独完成 Maven verify 和 JAR 打包。[复跑命令与组件边界](../09-development/README.md)列明各步所选测试。各步有重叠，不累计为全量用例数。

| 小批次 | 独立构建实测 | 关键证据 |
|---|---|---|
| [Flowable 8.0.0](../../backend/src/test/java/io/craft/bootstrap/FlowableTest.java) | 5 项通过，含架构 4 项 | 重建引擎后找回同一待办。引擎内部连接与应用 JDBC 的 pg_backend_pid 和 txid_current 一致。注入异常后待办及效果回滚，重办成功 |
| [回执与 Modulith JDBC 2.0.5](../../backend/src/test/java/io/craft/bootstrap/JournalTest.java) | 2 项通过，含 Flowable 回归 | 无上层事务拒绝执行。并发同键只写一次，异义冲突、撤权重放拒绝。重建事件仓储后取回待处理发布，重复消费只写一次，完成后待处理为空 |
| [Quartz 2.5.2 与 Worker](../../backend/src/test/java/io/craft/bootstrap/WorkerTest.java) | 8 项通过，含架构 4 项 | 重建调度器后恢复触发，同一时点仅一个意图。双线程竞争单项仅一方取得租约，过期代次及取消任务拒绝续租和完成。已尝试但结果不明时不重发。验证独立线程、可重试及正常完成 |
| [文件与模拟出站](../../backend/src/test/java/io/craft/bootstrap/AdapterTest.java) | 7 项通过，含架构 4 项 | 正常读写、摘要校验、超限、篡改、缺失和符号链接。活动事务中阻断文件及外部 I/O，模拟丢失响应返回 UNKNOWN，仅尝试一次 |

排障时确认 Flowable 引擎需显式关闭。事件仓储首次重建时 Spring 容器一并关闭了共享连接池，改为由隔离设施独占管理。随后遇到增量编译类型解析异常，清理产物重新编译通过。后续复跑采用 clean verify。

全量前增加组合事务测试。必要审计故障使已完成的测试流程任务恢复为待办，效果、命令回执、事件发布、审计均无残留。再次提交成功后待办清除，四类记录各一条。该场景覆盖真实组件与模拟源效果的原子性。

`scripts/check.sh` 退出 0。后端 24 项全部通过，无错误、失败或跳过，前端 2 项通过。Spotless 73 个 Java 文件、前端规范与类型检查、两端构建、探针隔离及 JAR 直连和 Vite 代理冒烟均通过。应用类目录未包含测试流程、探针 SQL 或隔离数据库辅助类。

验证限同一 JVM 内组件关闭和重建、单项任务、测试表及本机文件。未验证进程强杀、集群故障转移、正式业务锁计划、真实外部系统、正式文件安全扫描、生产容量或许可证准入。未放行业务接口或关闭验收候选。

## 2026-12-19 第三批后端公共基础能力

用户授权实施 DD09-ENG-04。基于第二批提交 `fbd0c24` 及本地未提交改动，在个人 Mac、本机 PostgreSQL 18.7 和随机 HTTP 端口验证。参见[复跑说明](../09-development/README.md)及 [DD-08.3 验证候选](../08-detailed-design/10-API及公共契约/DD-08.3-G-已确认决策及遗留事项.md)。

| 验证范围 | 实测结果 |
|---|---|
| 会话和隔离 | 模拟认证失败被拒绝，登录后会话 ID 变化。旧令牌、缺失、错误、表单替代和跨会话 CSRF 令牌均被拒绝。有效授权写入成功，无管理权限返回 403 |
| 同步撤权 | 同一测试身份的两个旧会话失效，其他测试身份仍可操作。校验服务异常返回 503 且未执行写入 |
| HTTP 和错误脱敏 | 健康检查返回 200，未认证访问 env、未知 API、登录和探针入口返回 401。验证 400、401、403、500、503 的错误体和追踪标识，模拟敏感参数及 SQL 片段未在响应和本轮构建日志中发现 |
| PostgreSQL 撤权竞争 | 通过 pg_blocking_pids 确认办理连接等待锁。撤权先提交，办理方取得锁后重读代次，拒绝旧授权，效果表为空且保留一条独立拒绝审计 |
| 审计异常 | 正常操作和成功审计落库。约束故障导致必要审计失败时新增效果回滚，拒绝审计故障也返回显式异常，不静默忽略 |
| 全量回归 | scripts/check.sh 退出 0。后端 14 项（Web 会话 3、默认入口 1、PostgreSQL 6、架构 4）全部通过，无跳过。前端 2 项通过。Spotless 62 个 Java 文件、ESLint、Prettier、类型检查、构建及代理冒烟通过。JAR 不含测试链、模拟身份类或探针 SQL |

原初始化记录中的未认证 GET 返回 403 已在本批调整为 401。上述验证关联 DD02-T08、DD02-T22、DD083-T05、DD083-T21 的技术场景。授权代次采用测试身份和单行数据库探针，未验证全平台多保护对象、真实银行身份、正式审计恢复或浏览器集成。候选验收状态不变。

## 2026-12-19 第二批数据库及持久化基础设施

用户确认继续实施。基于 `ffdd7ae` 和本地未提交改动，按 [DD09-ENG-03](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 补充迁移历史、失败恢复和事务可见性证据。使用本机 middleware PostgreSQL 18.7、JDBC 42.7.10、MyBatis 3.5.19、Flyway 11.14.1。复跑见[工程说明](../09-development/README.md)。

| PostgresTest 场景 | 本机结果 |
|---|---|
| 版本升级 | V1 后写入模拟记录，再升级至 V2，仅新增一次迁移，原记录仍可查询 |
| 历史与校验 | 首次执行两项，再次执行零项，历史版本和校验和存在。扰动隔离历史后校验拒绝 |
| 迁移失败 | V3 唯一约束冲突返回 23505，建表和失败版本均未保留，V1、V2 可重新校验且无需重放 |
| 事务与主键 | MyBatis 和 JDBC 后端会话一致，BIGINT Identity 主键回填。独立连接提交前不可见、提交后可见。显式回滚和唯一冲突回滚后仅保留已提交记录 |

首次连接时 5432 未监听，启动 Docker Desktop 和已有 postgres18 后执行验证。上述 4 项均通过，逐项验证 schema 清理。全量 `scripts/check.sh` 返回 0，后端 9 项（含架构 4、HTTP 1）、前端 2 项通过，后端无失败、错误或跳过。Spotless 56 个文件、前端规范与类型检查、两端构建、探针隔离和代理冒烟通过。应用 JAR 的 BOOT-INF/classes 下未发现 SQL。

范围仅限本机工程探针，未执行正式业务迁移、第三方升级、备份恢复或业务验收。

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
