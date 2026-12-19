# Craft

面向银行应用系统负责人及研发团队的研发全生命周期管理与持续质量治理平台。

一项需求从登记到投产，会产生规格、任务、代码审查、验收结论和版本记录。Craft 将这些资料按业务对象关联起来。负责人可以追踪延期和质量风险，团队成员可以查看当前任务、办理条件及上一步留下的证据。发生生产问题时，可反查版本和整改记录。

## 从哪里开始

[本地构建与启动](docs/09-development/README.md) · [工程验证结果](docs/10-testing/README.md) · [一键检查脚本](scripts/check.sh)

| 我想了解 | 阅读入口 |
|---|---|
| 平台管什么，谁来使用 | [项目概览](docs/01-project/README.md) |
| 一项需求怎样走到生产 | [核心业务流程](docs/01-project/04-核心业务流程.md) |
| 某个模块有哪些需求、设计和工作包 | [20 个领域模块](docs/99-management/领域模块导航.md) |
| 按需求编号核对页面、验收和实现责任 | [跨阶段需求索引](docs/04-traceability/04-跨阶段需求索引.md) |
| 查阅完整设计和配套矩阵 | [文档目录](docs/README.md) |
| 判断可开展的工作 | [项目状态](docs/99-management/PROJECT-STATUS.md) · [设计基线](docs/99-management/BASELINE.md) · [遗留事项](docs/99-management/OPEN-ISSUES.md) |

## 系统边界

一期覆盖流程与质量门禁、需求、任务与人力、AI 代码审查、版本投产、生产治理、工作台以及公共能力。正式立项、外部审批及生产执行由行内授权渠道负责。AI 提供审查建议，不能代替审批人作出决定。

[总体架构](docs/07-architecture/03-系统总体架构.md)规划由 Vue Web、Spring Boot 业务应用和 PostgreSQL 承载。当前工程提供后端公共设施、[前端模拟工作台与本地连接检查](docs/09-development/README.md#前端公共基础能力)。[全量验证记录](docs/10-testing/README.md)列明测试范围和待核对事项。工程授权与验证结论以项目状态为准。

维护文档前请阅读 [AI 协作规范](AGENTS.md) 和 [文档维护规范](docs/99-management/文档维护规范.md)。
