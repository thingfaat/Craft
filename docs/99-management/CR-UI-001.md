# CR-UI-001 前端 UI 技术选型变更

> 历史确认记录。2026-12-20 UI 选型已由[原型整合确认](UI-原型整合.md)调整；以下保留 2026-12-17 原文。

2026-12-17 · 用户正式确认 CR-UI-001-A～E 全部推荐方案。本次按用户书面指令修订一期前端技术基线，保留原版本及编号。变更前仓库为 main `55eb501f5c850d55adafc90830f7bedbb834c2b7`。

用户指定的依据为《Craft-CR-UI-001-Assessment.md》。当前可读材料未包含报告正文，故仅登记指令中明确的结论，A～E 分项原文与文档覆盖范围待对照。此项为来源核验缺口，方案确认状态不变。

## 生效范围

为统一一期通用组件来源，将基础控件、样式、业务交互和专业能力分开维护。

| 追踪入口 | 变更前 | 当前有效口径 |
|---|---|---|
| [AD-Q-015 原确认](../07-architecture/10-架构决策记录.md) → [AD-02](../07-architecture/02-技术选型及兼容矩阵.md) | shadcn-vue + Tailwind CSS + 自有业务组件，兼容候选含 Reka UI 和 TanStack Table | Element Plus 为一期唯一默认通用 UI 组件库。保留 Tailwind CSS 和 Craft 自有业务组件。shadcn-vue、Reka UI、TanStack Table 均不默认引入。 |
| [DD-Q-281](../08-detailed-design/详细设计决策记录.md) → [DD-08.5-E](../08-detailed-design/12-前端及业务控制/DD-08.5-E-Vue工程架构及状态管理.md) | 继承原通用 UI 库 | 基础适配改用 Element Plus。保留 Vue 3、TypeScript、Vite、Pinia、TanStack Query、Feature 分层及 R05 交互。ECharts、Vue Flow、Monaco 等专业组件及原验证责任不变。 |
| [DD-09-D](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) | Reka 2、Table 8 列入工程候选 | DD09-WP-00 内验证新组合，不新增选型阶段。版本、许可和兼容性待实测。 |

保持 [SRS-Q-011 与 SRS-AC-Q-011](../02-requirements/specifications/07A-SRS-Q-011易用性确认及验收.md) 原有口径。工程验证不代替角色任务验收。业务需求、领域、数据、API、事务、权限及验收标准均不变。

## DD09-WP-00 启动检查（2026-12-17）

按 [DD-09-A](../08-detailed-design/15-研发交接及工作包/DD-09-A-详细设计准出及实施约束.md) 与 [DD-09-C](../08-detailed-design/15-研发交接及工作包/DD-09-C-实施顺序及依赖关系.md) 核对。实时授权见[项目状态](PROJECT-STATUS.md)。

| 检查 | 结论与后续任务 |
|---|---|
| W0 进入条件 | G0。缺少工程初始化明确授权，真实验证环境与执行安排待落实。仅有设计变更授权。 |
| 工程授权后 | ENG-01/08 先核对目录、构建工具、依赖来源与协作约束，ENG-07 准备环境隔离、离线依赖、许可及 CI 证据。个人环境仅使用模拟数据。 |
| 工程验证 | 按授权范围落实 ENG-02 模块约束、ENG-03 真实 PG、ENG-04 认证撤权、ENG-05 Flowable 同事务及恢复、ENG-06 UI 专项。逐项保留环境、结果、缺陷与复测证据，当前均未执行。 |
| 业务切片 | 另需业务授权及逐项 G2/G3 核验。605 项 HTTP 仍阻断，16 项待确认决策按影响范围处理。50 条未去重发现、9 项 PDS、76 项动作缺口及[其他遗留](OPEN-ISSUES.md)继续跟踪。DD-08.6 保持带遗留收尾。 |

## 文档变更清单与静态核验

本记录新增，以下 19 份既有文档修订。
- [02-技术选型及兼容矩阵](../07-architecture/02-技术选型及兼容矩阵.md)
- [09-部署及工程架构](../07-architecture/09-部署及工程架构.md)
- [10-架构决策记录](../07-architecture/10-架构决策记录.md)
- [DD-01-公共技术规范及数据设计规范](../08-detailed-design/01-基础规范/DD-01-公共技术规范及数据设计规范.md)
- [DD-04-需求及研发资源详细设计](../08-detailed-design/04-需求及研发资源/DD-04-需求及研发资源详细设计.md)
- [DD-06-版本投产及生产治理详细设计](../08-detailed-design/06-版本投产及生产治理/DD-06-版本投产及生产治理详细设计.md)
- [DD-07-工作台数据交换及集成详细设计](../08-detailed-design/07-工作台及数据集成/DD-07-工作台数据交换及集成详细设计.md)
- [DD-08.5-E-Vue工程架构及状态管理](../08-detailed-design/12-前端及业务控制/DD-08.5-E-Vue工程架构及状态管理.md)
- [DD-08.5-G-已确认决策及遗留事项](../08-detailed-design/12-前端及业务控制/DD-08.5-G-已确认决策及遗留事项.md)
- [DD-09-B-研发工作包及任务拆分](../08-detailed-design/15-研发交接及工作包/DD-09-B-研发工作包及任务拆分.md)
- [DD-09-D-工程初始化及项目结构规划](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md)
- [DD-09-F-测试追踪及验收计划](../08-detailed-design/15-研发交接及工作包/DD-09-F-测试追踪及验收计划.md)
- [DD-09-G-研发交接及项目更新](../08-detailed-design/15-研发交接及工作包/DD-09-G-研发交接及项目更新.md)
- [详细设计决策记录](../08-detailed-design/详细设计决策记录.md)
- [BASELINE](BASELINE.md)
- [CHANGELOG](CHANGELOG.md)
- [DECISION-INDEX](DECISION-INDEX.md)
- [PROJECT-STATUS](PROJECT-STATUS.md)
- [README](README.md)

对照变更前 HEAD，88 项 AD-Q、295 项 DD-Q 和 DD-08.5-G 的 28 行原确认逐行一致。DD-Q-296～311 保持待确认。旧库名称仅用于历史、变更对照或说明不默认引入。804 项需求索引、605 项接口阻断及 716 项未执行候选未改动。文档本地文件链接、CSV 列数、JSON 解析及 Git 差异空白检查通过。未核验外部网址或报告原文，未执行软件测试。
