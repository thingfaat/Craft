# DD-09-D 工程初始化及项目结构规划

依据AD-02、AD-09、DD-01 §2、§3、§9、§10。以下是未来工程初始化方案，不创建代码目录、不安装依赖、不执行DDL。

```text
Craft/
  AGENTS.md
  README.md
  docs/                         # 现有正式文档
  backend/                     # 单主要Maven应用；非20个Maven子工程
    src/main/java/io/craft/
      CraftApplication.java
      bootstrap/
      orchestration/
      shared/
      requirement/ work/ review/ release/ production/ insight/
      workflow/ quality/ baseline/ risk/ collaboration/
      organization/ access/ configuration/ content/ integration/
      execution/ ai/ audit/ exchange/
    src/main/resources/db/migration/
    src/main/resources/db/vendor/
    src/test/
  frontend/src/
    app/ router/ layouts/ mocks/ types/ utils/ features/ components/ui/ components/shared/
    composables/ stores/ services/ shared/ styles/ assets/
  deploy/local/ container/ traditional/
  scripts/
  skills/
```

领域包内package-info.java、api/{command,query,event,dto}、application/{command,query,port}、domain/{model,service,policy,repository}、infrastructure/{persistence,adapter,configuration}、interfaces/{web,listener}。api是模块间契约，不是Controller；domain不依赖MyBatis或HTTP，orchestration仅调用合法公开契约。Feature按业务旅程组织，采用api/components/composables/pages/types/schemas/routes.ts/index.ts；Pinia客户端状态、TanStack Query服务端事实，授权及正式状态以服务端为准。

## 技术基线
Java21 LTS、Maven3.9.x Wrapper、Boot4.0.x/Framework7/Security7、Modulith2.0.x、MyBatis4.0.x候选、PostgreSQL18.x候选、Flowable OSS8.x与Spring AI2.0.x候选、Quartz、Flyway、JGit/JavaParser/PMD；前端工具链按 [AD-02](../../07-architecture/02-技术选型及兼容矩阵.md) 采用 Node.js 22.23.1 LTS、pnpm 11.11.0。其余前端选型为 Vite 8.x候选、Vue3/TS/Pinia3/Tailwind CSS 4、shadcn-vue（Reka UI）（版本待验证）、TanStack Query 5、ECharts6；工具链与依赖的兼容性、许可证及离线构建仍待验证。Redis/MQ/微服务/K8s等不作为默认前置。实际初始化须验证JDK、Boot BOM、Flowable与PG事务、离线可用及许可证，再冻结lockfile/BOM。

## 工程底座任务（候选）
| ID | 建设内容 | 最小验收证据 |
|---|---|---|
| DD09-ENG-01 | 仓库结构、分层AGENTS、构建Wrapper、版本与依赖来源 | 记录本地与 CI 的 Node.js、pnpm 实际版本并对照 AD-02，验证新环境从干净 Git 检出后可复现构建；无业务代码 |
| DD09-ENG-02 | 20模块显式声明、Modulith/ArchUnit，MG-01～08 | 合法依赖通过、非法跨模块/Mapper/环依赖负例失败 |
| DD09-ENG-03 | PG/MyBatis/Flyway迁移、真实事务验证设施 | 真实PG提交/回滚、唯一约束、迁移及历史；H2不代替PG |
| DD09-ENG-04 | 认证会话/CSRF、权限撤销、统一错误/审计与脱敏技术骨架 | 授权隔离、撤销与审计异常验证；不代替领域规则 |
| DD09-ENG-05 | Flowable、事件、命令回执、Worker、Quartz、文件与外部模拟 | 同物理事务、重启/竞争/恢复、真实源效果不被模拟伪造 |
| DD09-ENG-06 | Vue构建、路由/标签、统一HTTP、shadcn-vue（Reka UI）、Tailwind CSS 与 Craft 组件及设计 Token（见下节） | 构建、响应错误、独立权限、组件与E2E基础 |
| DD09-ENG-07 | 四环境、CI、制品、监控、备份/恢复及离线依赖 | SBOM/许可证/秘密检查、无公网、升级及恢复证据 |
| DD09-ENG-08 | 项目Skills及AI研发约束 | 任务授权、读取基线、实际测试、Git diff及证据；不自动修改需求或放行 |

四环境：个人Mac、集成测试、银行内网验证、正式；同代码基线、数据凭据/模拟隔离。传统Linux/Nginx同源优先，容器按批准环境，初期合并、按负载分Worker；不承诺容量数字。技术、基础设施、业务配置及秘密分离；单应用全局迁移版本，禁止正式自动结构变更，第三方迁移独立合法处理。CI顺序：依赖与秘密→编译/静态→架构→真实测试→Review→制品/SBOM/哈希。技术验证在获授权的工程阶段执行，不增设独立审查阶段。

## DD09-WP-00 内的 UI 专项验证

按[2026-12-20 原型整合确认](../../99-management/UI-原型整合.md)纳入 DD09-ENG-06，关联 [TV-11、TV-12](../../07-architecture/10B-架构验证及技术验证计划.md)。以下为工程授权后使用模拟数据执行的验证计划，全部未执行。

| 场景 | 操作及需保存的证据 |
|---|---|
| 构建与依赖 | 联动 ENG-01/07 检查 Vue、TS、Vite、shadcn-vue（Reka UI） 和 Tailwind CSS 的类型检查、按需加载、样式顺序、离线构建。记录依赖树、锁文件、制品体积、许可及来源。 |
| 主题与布局 | 比对基础样式重置、语义 Token、中文日期、密集表单、窄屏布局及浮层层级。保留浏览器版本、截图和冲突记录。 |
| 通用交互 | 操作表单校验、弹窗与抽屉，检查键盘焦点返回、错误定位和输入保留。留存组件测试和操作轨迹。 |
| Craft 业务适配 | 用模拟列表验证分页、筛选返回、固定列、选择及加载、空态、失败、撤权清理。记录 Query 缓存与页面状态，检查动作提示不越权。 |
| 专业组件 | 验证图表、流程、Diff、甘特与长列表在容器伸缩及标签切换时的表现。记录兼容缺口、资源占用及复测结果。 |

按 [DD-09-F](DD-09-F-测试追踪及验收计划.md) 归档环境、版本、结果和缺陷。能力不足时记录受影响场景及替代方案，涉及选型调整另行确认。
