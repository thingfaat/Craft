# 工程底座 · DD09-WP-00

2026-12-17 获准在本地初始化和验证工程。工程底座已包含后端公共设施与前端模拟工作台，业务实施需另行授权。参阅[项目状态](../99-management/PROJECT-STATUS.md)与[验证记录](../10-testing/README.md)。

[工程交付、四环境、离线 CI、制品及恢复演练](delivery.md)

[WP-00 干净检出复验](../10-testing/README.md) · [WP-19 审计追溯准入准备](wp19-admission.md)

[SYS-AUD-003 首切片正式设计版本 1](../08-detailed-design/15-研发交接及工作包/SYS-AUD-003-正式设计基线.md) · [三批复核与 G2 结论](../10-testing/wp19-sys-aud-003-baseline-review.md)（G2 未通过）

变更前资料 · [提供方合同](wp19-sys-aud-003-providers.md) · [正式设计变更清单](wp19-sys-aud-003-changes.md) · [依赖兼容性复核与 G2 再评审](../10-testing/wp19-sys-aud-003-reassessment.md)（未通过）

SYS-AUD-003 [上轮 G2 准入评审](../10-testing/wp19-sys-aud-003-g2-review.md)未通过。三份正式补充设计分别见[同次授权](wp19-sys-aud-003-authorization.md)、[根回执](wp19-sys-aud-003-receipt.md)、[基线与源事务](wp19-sys-aud-003-transaction.md)。

[SYS-AUD-003 阻断事项专项复核](wp19-sys-aud-003-blockers.md) · [八项方案确认记录](wp19-sys-aud-003-review.md) · [G2 实施合同正式评审稿](wp19-sys-aud-003-g2.md) · [验收证据清单与复核](../10-testing/wp19-sys-aud-003.md)

## 项目 Skills 与审查

[项目技能目录](../../skills/README.md)提供 AD-09 的 11 个任务技能及既有工程检查。按任务读取对应文件，遵守根目录及目标子目录 AGENTS.md。先核对用户授权、基线、允许操作和工作包，查看 `git status -sbuall`、`git diff` 和 `git diff --cached`。逐个检查新增文件，禁止按模型建议直接扩大范围。

```sh
python3 scripts/governance/check.py
python3 scripts/governance/test_check.py
python3 scripts/governance/admission.py
# 本次 ENG-08 专用，从第六批基线比较提交、暂存、工作区和未忽略新增文件
python3 scripts/governance/check.py --eng08-base e7067fa
```

前三项已接入全量检查。最后一项仅检查本批允许路径，不能识别同一路径内越权内容或推断用户授权。人工评审需逐项核对任务范围、源域责任、调用方法、负例、真实运行证据及风险。若改动涉及检查规则本身，对照原规则独立复核，保留失败与重跑记录。涉及新业务时使用[准入清单](admission.md)及[准出报告](../10-testing/wp00-review.md)。

## 环境与配置

使用 JDK 21、Maven Wrapper 3.9.10、Node 22.23.1、pnpm 11.11.0。首次构建需访问依赖仓库。浏览器回归需要本机安装 Google Chrome。本地复用 middleware 的 PostgreSQL 18 服务，地址为 `127.0.0.1:5432/craft`，本地用户为 `root`。数据目录由 middleware 管理。

如数据库未启动，在 middleware 目录运行 `docker compose --profile craft up -d --wait postgres`。后端脚本默认从 `backend/.env` 读取单行未加引号的 POSTGRES_PASSWORD。路径不同时设置 CRAFT_MIDDLEWARE_ENV 指向该文件。请勿将密码写入仓库。应用默认不自动迁移。

## 在 IDEA 中直接运行

首次配置时，在没有 `backend/.env` 的情况下复制 `backend/.env.example` 为 `backend/.env`，填入本机数据库密码并保留 `spring.profiles.default=local`。已有文件请勿覆盖。按 Java properties 格式保存，密码不加引号。

以 Maven 工程导入 `backend/pom.xml`，选用 JDK 21。工作目录设为 Craft 根目录或 backend 目录，运行 `io.craft.CraftApplication`。未指定活动环境时，本地文件提供默认环境 local。显式指定的活动环境优先。启动后访问 [健康检查](http://127.0.0.1:8080/actuator/health)，应返回 UP。

## 首次构建与全量检查

从完整仓库根目录执行 [scripts/check.sh](../../scripts/check.sh)。先启动本机 middleware 数据库，确保 8080 和 5173 空闲。测试会在本机 craft 库创建随机隔离的验证 schema 和探针表，结束时清理。请勿指向其他数据库。

```sh
scripts/check.sh
```

脚本先做秘密和依赖完整性预检，输出工具版本，按顺序运行前端锁定安装及检查、模拟构建及 Chrome 回归、后端 clean verify、JAR 探针隔离检查、JAR 和 Vite 代理冒烟、监控、SBOM 与验证包核验，任一步失败即停止。clean 会重建 backend/target。检查不会自动改写源码。可单独复查失败步骤。

| 命令（仓库根目录） | 作用 |
|---|---|
| `(cd frontend && pnpm install --frozen-lockfile && pnpm check)` | ESLint 零警告、Prettier、Vitest、vue-tsc 和 Vite 生产构建 |
| `(cd frontend && pnpm e2e)` | 构建普通制品及 dist-verify，使用临时端口运行[既有 Playwright 回归](../../frontend/tests/browser.mjs)与[原型入口回归](../../frontend/tests/prototype-browser.mjs)，旧回归覆盖本机 output/playwright 同名证据 |
| `(cd backend && ./mvnw -Dtest=ModulesTest,ArchitectureTest test)` | 仅架构测试，无需数据库。保留同级 docs 目录，IDE 单测工作目录设为 backend |
| `scripts/backend.sh clean verify` | 包含架构、本地库及 HTTP 探针、打包和 Spotless 检查。报告在 backend/target/surefire-reports |
| `scripts/smoke.sh` | 启动已打包服务和 Vite，检查首页、直连和代理健康，退出时停止临时进程。后端日志在 backend/target/smoke.log |

## 流程、事件、调度与外部适配

[DD09-ENG-05](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 在本机分四步构建。使用 [IsolatedDatabase](../../backend/src/test/java/io/craft/bootstrap/IsolatedDatabase.java) 为引擎和持久化探针单独创建随机 schema 与连接池，校验 current_schema，关闭池后清理并核查。仅在测试中加载对应版本组件的建表脚本。Quartz 自带脚本含 DROP 语句，不能手动对已有库表执行。

以下命令从仓库根目录分别运行。每次 clean 会清除上一次的 target 报告，复核单批结果后再执行下一步。

```sh
scripts/backend.sh -Dtest=FlowableTest,ModulesTest,ArchitectureTest clean verify
scripts/backend.sh -Dtest=JournalTest,FlowableTest clean verify
scripts/backend.sh -Dtest=WorkerTest,ModulesTest,ArchitectureTest clean verify
scripts/backend.sh -Dtest=AdapterTest,ModulesTest,ArchitectureTest clean verify
```

### 组件接入边界

1. [Flowable 装配](../../backend/src/main/java/io/craft/bootstrap/ProcessEngineSetup.java) 使用既有 DataSource 和 Spring 事务管理器。默认关闭自动建表、异步执行、IDM 和事件注册引擎。应用不会自动部署测试流程。引擎实例由创建者关闭。
2. [命令回执与事件](../../backend/src/main/java/io/craft/orchestration/CommandJournal.java) 仅接受已有事务内的本地同步命令。用例适配器负责受信任的主体、动作、意图键、规范摘要、授权重核与原子占位。重放先复核权限，同键同摘要返回原效果引用，异摘要映射为 HTTP 409。发布使用 Spring Modulith JDBC 仓储。正式表及消费方接入前，应用配置排除自动装配和恢复扫描。参见[幂等设计](../08-detailed-design/11-事务及并发控制/DD-08.4-D-幂等版本及合法业务唯一性设计.md)。
3. [Quartz](../../backend/src/main/java/io/craft/execution/infrastructure/IntentTrigger.java) 通过 JDBC 持久化调度，按触发器和计划时刻提交意图。[Worker](../../backend/src/main/java/io/craft/execution/infrastructure/LeaseWorker.java) 提供独立有界线程池，拒绝在活动事务中启动。队列适配器用数据库时间、持有者和代次约束领取、开始尝试、续租和完成。领取与开始尝试分别提交后才运行处理器。仅已证明无效果的失败可安排重试，未知结果须对账。参见[事件与后台执行设计](../08-detailed-design/11-事务及并发控制/DD-08.4-E-可靠事件后台执行及事务传播.md)。
4. [本机文件适配](../../backend/src/main/java/io/craft/content/infrastructure/LocalContentStore.java) 限专用目录及有大小上限的小文件，暂存校验后原子移动，读取时复核长度与 SHA-256。存储引用不代表正式证据。[出站边界](../../backend/src/main/java/io/craft/integration/infrastructure/OutboundAttempt.java) 只接受模拟或未知结果，禁止在活动事务内执行。模拟传输只在测试内提供。

当前普通启动不会启用调度、Worker 或外部连接。命令回执、任务队列的 PostgreSQL 适配器以及事件序列化样例均在测试代码中。正式接入还需按业务对象落实所有权、完整授权及锁计划、版本化迁移、事件契约与恢复策略。

## 后端认证、错误与审计基础设施

[DD09-ENG-04](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 的技术骨架遵循 [DD-02 §3、§7](../08-detailed-design/02-平台基础能力/DD-02-平台基础能力详细设计.md) 和 [DD-08.3-E](../08-detailed-design/10-API及公共契约/DD-08.3-E-异常幂等分页及版本协议.md)。从根目录运行以下专项测试，需本机 PostgreSQL。

```sh
scripts/backend.sh -Dtest=SessionSecurityTest,LocalInfrastructureTest,PostgresTest test
```

### HTTP 与会话

- [WebSecurity](../../backend/src/main/java/io/craft/bootstrap/WebSecurity.java) 仅允许匿名 GET /actuator/health。应用未注册登录及业务路由，默认认证管理器拒绝认证。模拟身份与 /probe 路由只存在于 [SessionSecurityTest](../../backend/src/test/java/io/craft/bootstrap/SessionSecurityTest.java) 的独立测试链。
- 同源服务端会话只使用 Cookie，设置 HttpOnly、SameSite=Strict、Secure。本机 local 配置为回环 HTTP 关闭 Secure，不能用于外部环境。SameSite 取值是本批工程配置，正式集成仍需验证。会话建立后变更会话 ID，写请求使用当前会话的 X-CSRF-Token 请求头。登录前令牌不可复用。
- 服务端通过 SessionVerifier 复核已认证会话。缺少适配器时不信任已有身份，失效会话注销并返回 401，复核服务异常阻断请求并返回 503。正式身份绑定、授权代次及停用信息须来自权威服务，不能使用客户端声明。
- [ApiResponse](../../backend/src/main/java/io/craft/shared/ApiResponse.java) 提供成功响应，健康检查保留原结构。[ApiErrors](../../backend/src/main/java/io/craft/bootstrap/ApiErrors.java) 统一安全链与 MVC 错误摘要。受保护 GET 缺少会话返回 401，授权或 CSRF 校验失败返回 403，格式错误返回 400。500 和 503 提示 RECONCILE_FIRST，应先核实实际效果。
- [RequestTrace](../../backend/src/main/java/io/craft/bootstrap/RequestTrace.java) 在服务端生成 UUID，响应头 X-Trace-Id 对应响应体 traceId。失败请求的技术日志仅记录状态和追踪标识。不得将原始异常、凭据、请求体或 URL 直接写入该日志。技术日志不能充当正式审计。

### 撤权与必要审计

[ProtectedTransaction](../../backend/src/main/java/io/craft/orchestration/ProtectedTransaction.java) 在 Spring REQUIRED 事务内调用用例提供的保护适配器。适配器须按既定顺序取得全部适用保护，再重读当前授权。授权通过后执行受保护操作，必要成功审计必须在同一事务内完成。审计写入失败须抛出异常。拒绝审计使用 REQUIRES_NEW 独立记录，写入异常通过 AuditUnavailable 向上传递。

具体身份、对象、用途、保护集合、审计存储及异常恢复仍由授权后的用例适配。当前仅有隔离探针验证，无正式授权表、业务审计表或通用放行逻辑。

## PostgreSQL 与迁移验证

在根目录执行 `scripts/backend.sh -Dtest=PostgresTest test` 可单独复跑 [数据库测试](../../backend/src/test/java/io/craft/PostgresTest.java)。脚本使用 local 环境。开始建表前核对 JDBC 地址、用户及 PostgreSQL 主版本。每项测试在独立的 `wp00_<随机值>` schema 内执行，结束时删除本次创建的 schema 并核实已清理。异常断电时先核查对应日志和名称，禁止按前缀批量清理。

- 按 [DD-01 §10.2](../08-detailed-design/01-基础规范/DD-01-公共技术规范及数据设计规范.md)，应用迁移统一使用 [db/migration](../../backend/src/main/resources/db/migration) 和全应用版本序列，已执行脚本保留原样。第三方脚本预留 [db/vendor](../../backend/src/main/resources/db/vendor)，不纳入应用自动扫描。两个目录均无正式 SQL。
- [默认配置](../../backend/src/main/resources/application.yml) 关闭启动时 Flyway 迁移和 Spring SQL 初始化，禁用 Flyway clean、自动基线及乱序迁移，保留命名校验和迁移前验证。正式脚本和执行另行授权。
- 测试独立加载 [V1、V2](../../backend/src/test/resources/probe)，使用各自 schema 内的 flyway_schema_history。测试版本不占用应用版本号。故障用例额外加载 [V3](../../backend/src/test/resources/probe-failure/V3__rollback_probe.sql)，故意触发重复主键。此用例会输出 Flyway ERROR，须同时核对 SQLSTATE 23505、回滚断言及 Surefire 结果，其他迁移错误需排查。
- MyBatis 测试用 Spring 事务内的 SET LOCAL 指定探针范围，JDBC 独立连接观察可见性。不得把探针 Mapper、故障 SQL 或历史扰动逻辑移入应用。

## 工程规范和边界

编辑器遵循 [.editorconfig](../../.editorconfig)。需修复格式时运行 `(cd backend && ./mvnw spotless:apply)` 和 `(cd frontend && pnpm format)`，复核差异。Java 使用 Google Java Format 的 AOSP 风格，前端采用单引号、无分号、100 列。Maven 依赖版本见 [POM](../../backend/pom.xml)，Wrapper 来自 Maven Central，前端按 [清单](../../frontend/package.json) 与 pnpm-lock.yaml 安装。

- [ModulesTest](../../backend/src/test/java/io/craft/ModulesTest.java) 执行 Modulith 验证，核对 20 个业务包、3 个技术包和 api 命名接口。按 [DD-08.2-D 矩阵](../08-detailed-design/09-领域模型及模块依赖/DD-08.2-D-20x20依赖矩阵.csv) 与 [边目录](../08-detailed-design/09-领域模型及模块依赖/DD-08.2-D-静态依赖边目录.csv) 双向比对调用方、提供方及模式，再逐域比对 113 条允许方向。模式保留在设计中，包声明只表示静态方向。
- [ArchitectureTest](../../backend/src/test/java/io/craft/ArchitectureTest.java) 依据 [DD-08.2-E](../08-detailed-design/09-领域模型及模块依赖/DD-08.2-E-Java包结构及公共复用.md) 检查生产字节码。业务代码按 api、domain、application、infrastructure、interfaces 分层。跨域只引用允许的公开 API，组合层不能引用业务内部实现，业务不能依赖组合或启动实现，shared 不能依赖业务。Mapper 限本域基础设施使用。测试样例单独放在 [fixtures](../../backend/src/test/java/fixtures)。
- 对照 [MG-01～08](../07-architecture/04-领域模块及依赖关系.md)，静态检查覆盖循环、模块边界和部分数据访问及技术依赖。逐方法白名单、动态 SQL、外部调用占用事务、配置绕行、事件替代授权等仍需审查与专项验证。人工和 AI 生成的代码执行相同检查。参见 [AI 工程检查流程](../../skills/craft-engineering-check/SKILL.md)。

## 前端公共基础能力

DD09-ENG-06 按[产品 R05](../06-product/03-全局交互及页面规范.md)、CR-UI-001 和 [DD-08.5-E](../08-detailed-design/12-前端及业务控制/DD-08.5-E-Vue工程架构及状态管理.md)实施。保留仓库同级 docs，菜单测试会直接读取 PD-02 和 DD-08.5-B 原表。

1. [启动与路由](../../frontend/src/router/index.ts)分离连接检查和开发入口。[目录测试](../../frontend/tests/catalog.test.ts)逐行对照 49 项菜单名称、分组、顺序与候选路径。
2. [统一请求](../../frontend/src/services/http.ts)限定同源路径，写命令要求 CSRF 和幂等键。查询按主体、代次、空间、用途和快照隔离。401/403 清理缓存并丢弃旧代次响应。结果不明时先核对，禁止自动重发写请求。
3. [语义变量](../../frontend/src/styles/tokens.css)统一 Element Plus 与 Craft 的主题和密度。Tailwind 负责布局。用户菜单的外观抽屉可切换紧凑模式、青绿色主题和菜单手风琴。
4. [空间外壳](../../frontend/src/layouts/WorkspaceShell.vue)从个人工作台进入，切换混合空间、模拟应用与底部系统设置。菜单在本空间复用标签，详情在原标签返回。标签、筛选和选择由 Pinia 管理，服务端投影由 Vue Query 管理。
5. [模拟页面](../../frontend/src/features/preview)以需求列表为例，切换加载状态和权限，检查筛选、分页、选择、详情返回、弹窗校验和撤权清理。模拟权限仅用于展示，正式授权需服务端独立判定。
6. 专业视图按需加载。研发交付、研发排期、任务列表、流程与审批、审查任务分别演示图表、甘特展示、虚拟列表、流程画布和只读差异。所有记录均为模拟数据，未实现业务办理。

2026-12-20 [原型整合](../99-management/UI-原型整合.md) 后，在 frontend 运行 `pnpm dev` 默认打开新生命周期工作台；旧工程验证可直达 `/w/personal/m/M01`、`/w/personal/m/M02-01` 或 `/settings/m/M10-01`。只有 `/health` 需要后端。普通 `pnpm build` 输出 dist，首页转到连接检查。专用 `pnpm build:verify` 输出 dist-verify，仅供本机验证，禁止发布。

## 本地开发

在两个终端分别运行以下命令，打开[模拟工作台](http://127.0.0.1:5173/)或[本机连接检查](http://127.0.0.1:5173/health)。

```sh
scripts/backend.sh run-jar
```

```sh
cd frontend
pnpm dev
```

后端源码有修改时重新构建或改用 `scripts/backend.sh spring-boot:run`。后端仅开放健康检查，其他请求默认拒绝。前端采用 Vue 3、Pinia、TanStack Vue Query、shadcn-vue（Reka UI）和 Tailwind CSS；Element Plus 仅用于既有工程验证，专业组件按需启用。

[工程规划](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) · [文档目录](../README.md)
