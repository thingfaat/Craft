# Craft · SRS-05 追踪依据及反向索引

本文件保留实际来源文字及索引，不将关系建议冒充原始文档已有关系。直接/间接仅为本轮追踪语义；规则及指标候选状态仍保留。SRS-Q 来自用户确认，能力组来自 SRS-03，非原 ZIP 内旧文档。原始业务检查内容为缩写时照录，不扩写为行内制度。

## 正式业务决策（132）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| DEC-001 | 内置标准流程模板，支持可视化配置 | docs/03-business-rules/01-业务决策记录.md:L10 | FR:WF-D001；FR:WF-D002 |
| DEC-002 | 按阶段责任角色审批，支持会签及或签 | docs/03-business-rules/01-业务决策记录.md:L11 | FR:APR-D001；FR:APR-D002；FR:APR-D003；FR:APR-D004；FR:APR-D005；FR:APR-D006（间）；FR:APR-D009（间） |
| DEC-003 | 授权人员审批豁免，必须留痕 | docs/03-business-rules/01-业务决策记录.md:L12 | FR:EX-D001；FR:EX-D002；FR:EX-D004 |
| DEC-004 | AI优先复核，争议由技术负责人裁决 | docs/03-business-rules/01-业务决策记录.md:L13 | FR:CL-D012（间）；FR:ACR-FIX-005；FR:ACR-FIX-007；FR:ACR-FIX-009 |
| DEC-005 | 审批后允许移出未完成需求，重新检查 | docs/03-business-rules/01-业务决策记录.md:L14 | FR:EX-D011；FR:REQ-CHG-005；FR:REL-SCOPE-006 |
| DEC-006 | 历史实例保留原版本，新需求使用新版本，必要时审批迁移 | docs/03-business-rules/01-业务决策记录.md:L15 | FR:WF-D008；FR:WF-D009；FR:WF-D010；FR:WF-D015；FR:CL-D001；FR:GATE-D001 |
| DEC-007 | 人员、需求、版本三级质量管控 | docs/03-business-rules/01-业务决策记录.md:L16 | FR:CL-D006；FR:CL-D007；FR:CL-D008；FR:GATE-D004；FR:GATE-D005；FR:GATE-D006；FR:REQ-DEV-002 |
| DEC-008 | 完整工作流，各阶段有审批及准入准出 | docs/03-business-rules/01-业务决策记录.md:L17 | FR:WF-D003；FR:WF-D006；FR:WF-D011；FR:WF-D012；FR:WF-D013；FR:WF-D014（间）；FR:WF-D016（间）；FR:APR-D007（间）；FR:APR-D008（间）；FR:GATE-D001；FR:GATE-D002；FR:GATE-D003；FR:GATE-D007；FR:GATE-D015；FR:REQ-REG-008（间）；FR:REQ-ANA-008；FR:REQ-PLN-005（间）；FR:REQ-DES-005；FR:REQ-DES-007；FR:REQ-TST-001；FR:REQ-TST-007；FR:REQ-TST-009；FR:REQ-CHG-009（间）；FR:REQ-CHG-010（间）；FR:REQ-MGT-002（间） |
| DEC-009 | 支持并行活动，满足汇聚条件后提交阶段审批 | docs/03-business-rules/01-业务决策记录.md:L18 | FR:WF-D005；FR:WF-D012 |
| DEC-010 | 根据角色、任务、影响范围动态分配检查项 | docs/03-business-rules/01-业务决策记录.md:L19 | FR:CL-D003；FR:CL-D004；FR:CL-D006；FR:CL-D009；FR:CL-D010（间）；FR:CL-D011（间）；FR:CL-D013；FR:CL-D014；FR:REQ-DEV-002；FR:TASK-QC-001 |
| DEC-011 | 支持多层模板继承及组合，上级强制检查不可随意删除 | docs/03-business-rules/01-业务决策记录.md:L20 | FR:CL-D001；FR:CL-D002 |
| DEC-012 | 普通场景按规则配置，关键审批必须经办审核分离 | docs/03-business-rules/01-业务决策记录.md:L21 | FR:APR-D011；FR:EX-D004 |
| DEC-013 | 根据变更影响范围使相关检查失效并重新审批 | docs/03-business-rules/01-业务决策记录.md:L22 | FR:APR-D012；FR:APR-D013；FR:CL-D015；FR:GATE-D012；FR:GATE-D013；FR:GATE-D014；FR:GATE-D016；FR:REQ-CHG-008；FR:TASK-QC-006 |
| DEC-014 | 按风险及制度配置，强制合规底线不可豁免 | docs/03-business-rules/01-业务决策记录.md:L23 | FR:CL-D005；FR:GATE-D010；FR:EX-D001；FR:EX-D003；FR:EX-D004；FR:EX-D005；FR:EX-D006；FR:EX-D007（间） |
| DEC-015 | 允许按模板并行或提前准备，正式准出必须满足依赖条件 | docs/03-business-rules/01-业务决策记录.md:L24 | FR:REQ-TST-009；FR:REQ-DEL-003 |
| DEC-016 | 所有需确认问题完成确认，阻断问题闭环或合法豁免，当前基线已审查 | docs/03-business-rules/01-业务决策记录.md:L25 | FR:GATE-D009；FR:REQ-DEV-008；FR:ACR-BASE-008 |
| DEC-017 | AI不可用时经授权审批，由独立人员替代审查并保留证据 | docs/03-business-rules/01-业务决策记录.md:L26 | FR:GATE-D011；FR:EX-D009；FR:ACR-BASE-012；NFR:NFR-REL-005 |
| DEC-018 | 支持节点、连线、分支、并行、门禁、审批、模板绑定等完整业务配置 | docs/03-business-rules/01-业务决策记录.md:L27 | FR:WF-D002；FR:WF-D003；FR:WF-D004；FR:WF-D005；FR:WF-D007；FR:APR-D005 |
| DEC-019 | 需求层级模型：支持业务需求、系统需求、研发任务的层级关联 | docs/03-business-rules/01-业务决策记录.md:L54 | FR:REQ-REG-001；FR:REQ-REG-002（间）；FR:REQ-REG-003（间）；FR:REQ-REG-004（间）；FR:REQ-REG-005；FR:REQ-REG-007（间）；FR:REQ-ANA-001（间）；FR:REQ-PLN-001；FR:REQ-MGT-001（间） |
| DEC-020 | 需求规格管理：支持文档及结构化需求规格条目，并关联任务、测试及验收 | docs/03-business-rules/01-业务决策记录.md:L55 | FR:REQ-REG-006；FR:REQ-ANA-002；FR:REQ-ANA-003；FR:REQ-ANA-006；FR:REQ-ANA-007；FR:REQ-ANA-008；FR:REQ-DEV-007（间）；FR:REQ-TST-002（间）；FR:REQ-TST-008；FR:REQ-TST-010；FR:REQ-MGT-009；FR:TASK-WBS-004 |
| DEC-021 | 需求疑问管理：独立疑问台账，支持责任人、处理时限、阻断级别及确认记录 | docs/03-business-rules/01-业务决策记录.md:L56 | FR:REQ-ANA-004 |
| DEC-022 | 正式立项约束：允许制度及模板规定的提前准备，正式实施必须获得授权 | docs/03-business-rules/01-业务决策记录.md:L57 | FR:REQ-ANA-009；FR:REQ-ANA-010 |
| DEC-023 | 研发容量管控：产生风险及人力缺口，由负责人审批计划调整或风险应对 | docs/03-business-rules/01-业务决策记录.md:L58 | FR:REQ-PLN-004；FR:REQ-PLN-009；FR:REQ-MGT-003；FR:TEAM-CAP-009 |
| DEC-024 | 技术影响面管理：结构化影响面，动态驱动 CheckList、Review 规则、测试及投产准备 | docs/03-business-rules/01-业务决策记录.md:L59 | FR:CL-D014；FR:REQ-ANA-005；FR:REQ-DES-002；FR:REQ-DES-003（间）；FR:REQ-DES-004；FR:REQ-DES-005；FR:REQ-DEV-005（间）；FR:ACR-CTX-004 |
| DEC-025 | 测试阶段代码修复：主阶段保持不变，通过修复任务执行增量 Review 和受影响检查 | docs/03-business-rules/01-业务决策记录.md:L60 | FR:REQ-TST-003（间）；FR:REQ-TST-004；FR:REQ-TST-005；FR:TASK-QC-005 |
| DEC-026 | 需求分期交付：支持独立交付单元，各自具有实施及质量状态，需求汇总整体结果 | docs/03-business-rules/01-业务决策记录.md:L61 | FR:REQ-DEL-001；FR:REQ-DEL-002；FR:REQ-DEL-005；FR:REQ-DEL-008；FR:TASK-WBS-003 |
| DEC-027 | 需求变更及基线：关键变更须申请审批，生成新基线并重新评估受影响质量检查 | docs/03-business-rules/01-业务决策记录.md:L62 | FR:REQ-ANA-007；FR:REQ-PLN-010；FR:REQ-DES-006；FR:REQ-TST-006；FR:REQ-CHG-001；FR:REQ-CHG-002；FR:REQ-CHG-003；FR:REQ-CHG-004；FR:REQ-CHG-005；FR:REQ-CHG-006；FR:REQ-CHG-007；FR:REQ-CHG-008；FR:TASK-LIFE-006（间） |
| DEC-028 | 跨系统依赖：独立依赖事项，管理责任方、跟进人、期限及阻断影响 | docs/03-business-rules/01-业务决策记录.md:L63 | FR:REQ-PLN-008；FR:REQ-PLN-009 |
| DEC-029 | 需求关闭机制：全部必需交付项及生产验证完成，遗留风险合法处置，经过关闭审批 | docs/03-business-rules/01-业务决策记录.md:L64 | FR:REQ-DEL-006；FR:REQ-DEL-007；FR:REQ-DEL-009；FR:REQ-DEL-010 |
| DEC-030 | WBS 任务层级：支持多层工作包、执行任务及子任务，汇总层不重复统计 | docs/03-business-rules/01-业务决策记录.md:L70 | FR:REQ-PLN-001；FR:TASK-WBS-001；FR:TASK-WBS-002；FR:TASK-WBS-003；FR:TASK-WBS-004；FR:TASK-WBS-008；FR:TASK-EST-003 |
| DEC-031 | 任务管理范围：统一管理分析、设计、开发、测试、投产、运维、治理及必要团队事务 | docs/03-business-rules/01-业务决策记录.md:L71 | FR:TASK-WBS-005；FR:TASK-WBS-006（间）；FR:TASK-LIFE-003（间）；FR:TASK-LIFE-004（间）；FR:OPS-EFF-001 |
| DEC-032 | 人员责任机制：唯一主负责人，支持多名协作人员及各自工作量 | docs/03-business-rules/01-业务决策记录.md:L72 | FR:REQ-PLN-003；FR:REQ-DES-001；FR:TASK-LIFE-001；FR:TASK-LIFE-002；FR:TASK-LIFE-007；FR:TEAM-SKILL-002（间） |
| DEC-033 | 人员能力及培养：支持业务及技术能力矩阵、主备责任人及轻量培养计划 | docs/03-business-rules/01-业务决策记录.md:L73 | FR:TEAM-SKILL-003；FR:TEAM-SKILL-004；FR:TEAM-SKILL-005；FR:TEAM-SKILL-006；FR:TEAM-SKILL-007；FR:TEAM-SKILL-008；FR:TEAM-EFF-009 |
| DEC-034 | 工作量评估：支持WBS估算、三点估算、批准基线、实际投入及剩余工作量 | docs/03-business-rules/01-业务决策记录.md:L74 | FR:REQ-PLN-002；FR:REQ-MGT-004；FR:TASK-WBS-008；FR:TASK-EST-001；FR:TASK-EST-002；FR:TASK-EST-003；FR:TASK-EST-004；FR:TASK-EST-006；FR:TASK-EST-007；FR:TASK-EST-008；FR:TEAM-EFF-003 |
| DEC-035 | 实际工作量登记：支持每日快速登记、每周确认及小任务完成登记 | docs/03-business-rules/01-业务决策记录.md:L75 | FR:TASK-EST-005；FR:TEAM-EFF-001；FR:TEAM-EFF-002；FR:OPS-EFF-002 |
| DEC-036 | 任务依赖及关键路径：支持FS、SS、FF依赖、关键路径、时间余量及资源冲突识别 | docs/03-business-rules/01-业务决策记录.md:L76 | FR:REQ-PLN-005；FR:REQ-PLN-006；FR:TASK-PLAN-001；FR:TASK-PLAN-003；FR:TASK-PLAN-004；FR:TASK-PLAN-005；FR:TASK-PLAN-006；FR:TASK-PLAN-007；FR:TASK-PLAN-009；FR:TASK-PLAN-010（间）；FR:TEAM-CAP-007；FR:TASK-RISK-006 |
| DEC-037 | 人员容量模型：人员容量全局统一，支持工作日历、请假、预留及跨系统占用 | docs/03-business-rules/01-业务决策记录.md:L77 | FR:REQ-PLN-004；FR:TASK-PLAN-002；FR:TEAM-CAP-001；FR:TEAM-CAP-002；FR:TEAM-CAP-003；FR:TEAM-CAP-004；FR:TEAM-CAP-005；FR:TEAM-CAP-007；FR:TEAM-CAP-008；FR:TEAM-CAP-009；FR:TEAM-CAP-011；FR:TEAM-CAP-012；FR:TEAM-EFF-008；FR:OPS-EFF-003 |
| DEC-038 | 人员分配方式：根据能力、容量及培养目标推荐，负责人确认 | docs/03-business-rules/01-业务决策记录.md:L78 | FR:TEAM-CAP-006；FR:TEAM-CAP-010 |
| DEC-039 | 进度统计口径：任务完成情况按批准权重汇总，执行、质量及交付进度独立管理 | docs/03-business-rules/01-业务决策记录.md:L79 | FR:REQ-DEV-001；FR:REQ-MGT-004；FR:TASK-RISK-001；FR:TASK-RISK-002 |
| DEC-040 | 阻塞及延期管理：独立阻塞事项、责任跟进、预计完成时间及影响传播 | docs/03-business-rules/01-业务决策记录.md:L80 | FR:WF-D017（间）；FR:REQ-MGT-003；FR:TASK-PLAN-008；FR:TASK-RISK-003；FR:TASK-RISK-004；FR:TASK-RISK-005；FR:TASK-RISK-006；FR:TASK-RISK-007；FR:TASK-RISK-008 |
| DEC-041 | 任务质量及验收：按任务类型配置交付物、检查及验收要求，并联动需求门禁 | docs/03-business-rules/01-业务决策记录.md:L81 | FR:TASK-WBS-006；FR:TASK-WBS-007；FR:TASK-LIFE-005；FR:TASK-LIFE-006；FR:TASK-LIFE-008；FR:TASK-QC-001；FR:TASK-QC-002；FR:TASK-QC-003；FR:TASK-QC-006；FR:TASK-QC-007；FR:ACR-FIX-002 |
| DEC-042 | 研发效能指标用途：用于资源协调、流程改善、质量治理及团队成长，不直接作为个人绩效评分 | docs/03-business-rules/01-业务决策记录.md:L82 | FR:TEAM-EFF-001；FR:TEAM-EFF-004；FR:TEAM-EFF-005；FR:TEAM-EFF-006；FR:TEAM-EFF-007；FR:TEAM-EFF-010 |
| DEC-043 | 审查层级：支持 Commit、Task、Requirement、Version 四层审查，按有效依据复用结果 | docs/03-business-rules/01-业务决策记录.md:L92 | FR:ACR-BASE-001；FR:ACR-BASE-002；FR:ACR-BASE-003；FR:ACR-BASE-004；FR:ACR-BASE-005 |
| DEC-044 | 审查触发机制：夜间持续增量审查，支持主动审查、整改复核及阶段基线审查 | docs/03-business-rules/01-业务决策记录.md:L93 | FR:ACR-SCAN-001；FR:ACR-EXEC-001；FR:ACR-EXEC-002 |
| DEC-045 | 代码仓库及分支：支持 Git 多仓库、多分支及共享仓库，审查范围可配置 | docs/03-business-rules/01-业务决策记录.md:L94 | FR:ACR-REPO-001；FR:ACR-REPO-002；FR:ACR-REPO-004；FR:ACR-REPO-005；FR:ACR-REPO-007（间）；FR:ACR-REPO-008 |
| DEC-046 | 增量扫描及首次接入：根据实际新增提交及覆盖记录增量扫描，首次确认基线，存量按需专项治理 | docs/03-business-rules/01-业务决策记录.md:L95 | FR:ACR-REPO-006；FR:ACR-SCAN-002；FR:ACR-SCAN-003；FR:ACR-SCAN-004；FR:ACR-SCAN-005；FR:ACR-SCAN-006；FR:ACR-SCAN-007；FR:ACR-SCAN-009；FR:ACR-SCAN-010 |
| DEC-047 | 代码追溯：支持提交编号、分支、合并请求等自动关联及人工认领，AI辅助推荐 | docs/03-business-rules/01-业务决策记录.md:L96 | FR:REQ-DEV-003；FR:TASK-LIFE-008；FR:ACR-LINK-001；FR:ACR-LINK-002；FR:ACR-LINK-003；FR:ACR-LINK-004；FR:ACR-LINK-005；FR:ACR-LINK-006；FR:ACR-LINK-007；FR:ACR-LINK-008 |
| DEC-048 | 审查上下文：结合授权代码、调用链、需求、设计、业务规则，支持按需补充上下文 | docs/03-business-rules/01-业务决策记录.md:L97 | FR:ACR-CTX-001；FR:ACR-CTX-002；FR:ACR-CTX-003；FR:ACR-CTX-004；FR:ACR-CTX-005；FR:ACR-CTX-006；FR:ACR-CTX-007；FR:ACR-CTX-008；FR:ACR-CTX-009；FR:ACR-CTX-010；FR:ACR-RULE-005 |
| DEC-049 | 审查规则库：支持多层规则组合、适用条件、规则版本、验证集及审核发布 | docs/03-business-rules/01-业务决策记录.md:L98 | FR:ACR-CTX-006；FR:ACR-RULE-001；FR:ACR-RULE-002；FR:ACR-RULE-003；FR:ACR-RULE-004；FR:ACR-RULE-005；FR:ACR-RULE-006；FR:ACR-RULE-007；FR:ACR-RULE-008；FR:ACR-RULE-009；FR:ACR-RULE-010 |
| DEC-050 | 模型管理：支持多个授权模型及分级审查策略，按实际能力及资源进行配置 | docs/03-business-rules/01-业务决策记录.md:L99 | FR:ACR-MODEL-001；FR:ACR-MODEL-002；FR:ACR-MODEL-003；FR:ACR-MODEL-004；FR:ACR-MODEL-005；FR:ACR-MODEL-006；FR:ACR-MODEL-007；FR:ACR-MODEL-008 |
| DEC-051 | 审查任务调度：支持优先级、失败重试、部分完成及补审，报告明确未审查范围 | docs/03-business-rules/01-业务决策记录.md:L100 | FR:ACR-SCAN-008；FR:ACR-EXEC-003；FR:ACR-EXEC-004；FR:ACR-EXEC-005；FR:ACR-EXEC-006；FR:ACR-EXEC-007；FR:ACR-EXEC-008；FR:ACR-EXEC-010（间）；FR:ACR-RPT-005；FR:ACR-SEC-008 |
| DEC-052 | 问题分级及证据：采用P0至P3分级，风险严重性与证据充分度独立，支持人工核验及调整 | docs/03-business-rules/01-业务决策记录.md:L101 | FR:ACR-RULE-004；FR:ACR-EXEC-009；FR:ACR-ISSUE-001；FR:ACR-ISSUE-002；FR:ACR-ISSUE-003；FR:ACR-ISSUE-004；FR:ACR-ISSUE-005（间）；FR:ACR-ISSUE-010；FR:ACR-ISSUE-011（间） |
| DEC-053 | 问题归并及存量治理：按根因及影响范围归并，保留发现历史，区分存量与新增并跟踪复发 | docs/03-business-rules/01-业务决策记录.md:L102 | FR:TASK-QC-004；FR:ACR-SCAN-010；FR:ACR-ISSUE-001；FR:ACR-ISSUE-006；FR:ACR-ISSUE-007；FR:ACR-ISSUE-008；FR:ACR-ISSUE-009；FR:ACR-FIX-003；FR:ACR-FIX-012；FR:ACR-RPT-008 |
| DEC-054 | 整改及不整改分类：区分接受整改、误报异议及风险接受，分别执行整改复核、理由复核和豁免审批 | docs/03-business-rules/01-业务决策记录.md:L103 | FR:REQ-DEV-004；FR:TASK-QC-003；FR:TASK-QC-004；FR:ACR-ISSUE-005；FR:ACR-FIX-001；FR:ACR-FIX-002；FR:ACR-FIX-003；FR:ACR-FIX-004；FR:ACR-FIX-006；FR:ACR-FIX-008；FR:ACR-FIX-011；FR:ACR-FIX-012 |
| DEC-055 | 人工裁决与复核：AI优先复核，高风险及争议按规则独立人工裁决，不允许无新增证据反复复核绕行 | docs/03-business-rules/01-业务决策记录.md:L104 | FR:ACR-FIX-005；FR:ACR-FIX-007；FR:ACR-FIX-009；FR:ACR-FIX-010；FR:ACR-FIX-013 |
| DEC-056 | 基线质量门禁：校验实际交付基线、审查覆盖及问题闭环，变更后重新评估，版本执行集成风险审查 | docs/03-business-rules/01-业务决策记录.md:L105 | FR:GATE-D009；FR:REQ-DEV-004；FR:REQ-DEV-006；FR:REQ-TST-001；FR:ACR-SCAN-007；FR:ACR-FIX-004；FR:ACR-BASE-003；FR:ACR-BASE-004；FR:ACR-BASE-005；FR:ACR-BASE-006；FR:ACR-BASE-007；FR:ACR-BASE-008；FR:ACR-BASE-009；FR:ACR-BASE-010；FR:ACR-BASE-011；FR:ACR-SEC-007 |
| DEC-057 | 报告与持续治理：按角色生成报告及待办，支持生产问题反向沉淀规则、质量趋势及治理任务 | docs/03-business-rules/01-业务决策记录.md:L106 | FR:ACR-RULE-010；FR:ACR-RULE-011；FR:ACR-MODEL-007；FR:ACR-RPT-001；FR:ACR-RPT-002；FR:ACR-RPT-003；FR:ACR-RPT-004；FR:ACR-RPT-005；FR:ACR-RPT-006；FR:ACR-RPT-007；FR:ACR-RPT-008；FR:ACR-RPT-009；FR:ACR-RPT-010 |
| DEC-058 | 安全及应急机制：按授权控制代码和数据范围，防止审查指令被覆盖，保留审计证据，支持授权人工替代审查 | docs/03-business-rules/01-业务决策记录.md:L107 | FR:ACR-REPO-003；FR:ACR-CTX-010；FR:ACR-MODEL-008；FR:ACR-EXEC-009；FR:ACR-BASE-012；FR:ACR-SEC-001；FR:ACR-SEC-002；FR:ACR-SEC-003；FR:ACR-SEC-004；FR:ACR-SEC-005；FR:ACR-SEC-006；FR:ACR-SEC-007；FR:ACR-SEC-008；FR:ACR-SEC-009 |
| DEC-059 | 版本业务模型：统一投产窗口下支持独立应用版本、发布单元及执行批次 | docs/03-business-rules/01-业务决策记录.md:L117 | FR:REL-CORE-001；FR:REL-CORE-002；FR:REL-CORE-005；FR:REL-CORE-006；FR:REL-CORE-007（间）；FR:REL-SCOPE-003；FR:REL-BASE-002 |
| DEC-060 | 版本交付范围：以需求交付单元纳入版本，区分候选、正式、锁定及实际交付范围 | docs/03-business-rules/01-业务决策记录.md:L118 | FR:REQ-PLN-007；FR:REQ-DEL-002；FR:REL-SCOPE-001；FR:REL-SCOPE-002；FR:REL-SCOPE-003；FR:REL-SCOPE-004 |
| DEC-061 | 正常定版计划：内置周一程序、周二材料、周三测试及ITSM申请、周五投产验证模板，支持制度化调整 | docs/03-business-rules/01-业务决策记录.md:L119 | FR:REQ-DEL-003；FR:REL-CORE-002；FR:REL-PLAN-001；FR:REL-PLAN-004；FR:REL-PLAN-005；FR:REL-PLAN-006；FR:REL-PLAN-007；FR:REL-PLAN-008；FR:REL-PLAN-009；FR:REL-PLAN-010（间） |
| DEC-062 | 特殊及紧急流程：特殊定版与紧急投产采用独立模板及授权流程，保留正常计划及变更依据 | docs/03-business-rules/01-业务决策记录.md:L120 | FR:REL-CORE-003；FR:REL-PLAN-002；FR:REL-PLAN-003；FR:REL-ITSM-007；FR:REL-ITSM-008 |
| DEC-063 | 版本范围调整：经过审批调整范围，核验代码、脚本、配置及共享影响，重新计算门禁 | docs/03-business-rules/01-业务决策记录.md:L121 | FR:REL-SCOPE-005；FR:REL-SCOPE-006；FR:REL-SCOPE-007；FR:REL-SCOPE-008；FR:REL-BASE-005 |
| DEC-064 | 版本基线管理：独立管理范围、程序、材料、测试基线及最终交付基线，保留历史版本和关联关系 | docs/03-business-rules/01-业务决策记录.md:L122 | FR:REQ-DEL-004；FR:REL-CORE-008；FR:REL-SCOPE-004；FR:REL-PLAN-007；FR:REL-BASE-008；FR:REL-MAT-006；FR:REL-MAT-008；FR:REL-TEST-008 |
| DEC-065 | 程序定版：确认实际程序制品及代码基线，校验交付范围、适用质量要求及版本级Review | docs/03-business-rules/01-业务决策记录.md:L123 | FR:REL-BASE-001；FR:REL-BASE-002；FR:REL-BASE-003；FR:REL-BASE-004；FR:REL-BASE-005；FR:REL-BASE-006；FR:REL-BASE-007；FR:REL-BASE-008 |
| DEC-066 | 材料定版：支持正式附件及结构化程序清单、脚本、配置、投产步骤、回退和验证信息 | docs/03-business-rules/01-业务决策记录.md:L124 | FR:REL-MAT-001；FR:REL-MAT-002；FR:REL-MAT-003；FR:REL-MAT-004；FR:REL-MAT-005；FR:REL-MAT-006；FR:REL-MAT-007；FR:REL-MAT-008 |
| DEC-067 | 测试定版：核验实际测试对象、覆盖范围、缺陷及当前投产基线适用性，变化后评估必要回归 | docs/03-business-rules/01-业务决策记录.md:L125 | FR:REQ-TST-006；FR:REL-TEST-001；FR:REL-TEST-002；FR:REL-TEST-003；FR:REL-TEST-004；FR:REL-TEST-005；FR:REL-TEST-006；FR:REL-TEST-007；FR:REL-TEST-008 |
| DEC-068 | ITSM 外部流程：独立跟踪投产时间及投产流程申请，绑定交付依据，区分申请完成与审批通过 | docs/03-business-rules/01-业务决策记录.md:L126 | FR:GATE-D008（间）；FR:REL-ITSM-001；FR:REL-ITSM-002；FR:REL-ITSM-003；FR:REL-ITSM-004；FR:REL-ITSM-005；FR:REL-ITSM-006 |
| DEC-069 | 重定版管理：独立重定版申请及审批，按影响重新审查、测试及核验审批，形成新基线 | docs/03-business-rules/01-业务决策记录.md:L127 | FR:ACR-BASE-010；FR:REL-ITSM-006；FR:REL-REFREEZE-001；FR:REL-REFREEZE-002；FR:REL-REFREEZE-003；FR:REL-REFREEZE-004；FR:REL-REFREEZE-005；FR:REL-REFREEZE-006；FR:REL-REFREEZE-007；FR:REL-REFREEZE-008 |
| DEC-070 | 投产执行管理：结构化投产计划及步骤、依赖、责任人和实际结果，生产操作由正式授权渠道执行 | docs/03-business-rules/01-业务决策记录.md:L128 | FR:REL-DEPLOY-001；FR:REL-DEPLOY-002；FR:REL-DEPLOY-004；FR:REL-DEPLOY-008 |
| DEC-071 | 投产异常及回退：授权人员决定继续、局部处置或回退，记录实际生产状态及恢复验证 | docs/03-business-rules/01-业务决策记录.md:L129 | FR:REL-DEPLOY-005；FR:REL-DEPLOY-006；FR:REL-DEPLOY-007 |
| DEC-072 | 技术验证及关闭：独立管理发布结果、技术验证、业务验证及延迟验证，满足关闭门禁后审批归档 | docs/03-business-rules/01-业务决策记录.md:L130 | FR:REQ-DEL-005；FR:REQ-DEL-006；FR:REQ-DEL-007；FR:REL-CORE-006；FR:REL-DEPLOY-008；FR:REL-VERIFY-001；FR:REL-VERIFY-002；FR:REL-VERIFY-003；FR:REL-VERIFY-004；FR:REL-VERIFY-005；FR:REL-VERIFY-006；FR:REL-VERIFY-007；FR:REL-VERIFY-008 |
| DEC-073 | 定版考核机制：考核规则版本化，区分实际行为与考核认定，支持统计口径、例外、扣分及预测 | docs/03-business-rules/01-业务决策记录.md:L131 | FR:REL-REFREEZE-008；FR:REL-ASSESS-001；FR:REL-ASSESS-002；FR:REL-ASSESS-003；FR:REL-ASSESS-004；FR:REL-ASSESS-005；FR:REL-ASSESS-006；FR:REL-ASSESS-007；FR:REL-ASSESS-008 |
| DEC-074 | 版本质量门禁：按阶段汇总人员及需求检查，执行版本独立门禁、基线一致性、正式审批及最终复核 | docs/03-business-rules/01-业务决策记录.md:L132 | FR:REL-CORE-004（间）；FR:REL-PLAN-008；FR:REL-BASE-006；FR:REL-DEPLOY-003；FR:REL-GATE-001；FR:REL-GATE-002；FR:REL-GATE-003；FR:REL-GATE-004；FR:REL-GATE-005；FR:REL-GATE-006；FR:REL-GATE-007 |
| DEC-075 | 生产业务对象模型：独立管理生产事件、生产问题、生产维护及修复需求，支持多对多业务关联 | docs/03-business-rules/01-业务决策记录.md:L133 | FR:REQ-MGT-006；FR:REL-VERIFY-006；FR:INC-CORE-001；FR:INC-CORE-002；FR:INC-RESP-006；FR:PRB-CORE-001；FR:PRB-CORE-002；FR:PRB-CORE-003；FR:OPS-CORE-002 |
| DEC-076 | 生产事件分级：按业务、资金、数据、客户、可用性等多维评估，支持动态分级及正式制度映射 | docs/03-business-rules/01-业务决策记录.md:L134 | FR:INC-CORE-003；FR:INC-IMPACT-001；FR:INC-IMPACT-002；FR:INC-IMPACT-006 |
| DEC-077 | 影响范围管理：结构化记录已确认及潜在影响、异常金额及实际损失，支持动态核验及历史追溯 | docs/03-business-rules/01-业务决策记录.md:L135 | FR:INC-CORE-004；FR:INC-IMPACT-002；FR:INC-IMPACT-003；FR:INC-IMPACT-004；FR:INC-IMPACT-005；FR:INC-IMPACT-007 |
| DEC-078 | 应急响应机制：唯一事件负责人、应急协作、分级响应时限、升级及完整处理时间线 | docs/03-business-rules/01-业务决策记录.md:L136 | FR:INC-CORE-005；FR:INC-CORE-006；FR:INC-CORE-007；FR:INC-CORE-008（间）；FR:INC-IMPACT-006；FR:INC-IMPACT-008；FR:INC-RESP-001；FR:INC-RESP-002；FR:INC-RESP-003；FR:INC-RESP-004；FR:INC-RESP-005；FR:INC-RESP-006；FR:INC-RESP-007；FR:INC-RESP-009；FR:PRB-CORE-008（间）；FR:OPS-SEC-006 |
| DEC-079 | 事件与问题关闭：事件恢复与根因治理独立流转，永久修复及风险接受分别确认并统计 | docs/03-business-rules/01-业务决策记录.md:L137 | FR:INC-CORE-007；FR:INC-RESP-007；FR:INC-RESP-008；FR:INC-RESP-010；FR:PRB-CORE-009；FR:PRB-CORE-010；FR:PRB-FIX-001；FR:PRB-FIX-007；FR:PRB-FIX-008；FR:PRB-FIX-009 |
| DEC-080 | 根因分析模型：支持直接原因、技术根因、触发条件、检测及过程缺口，保留假设、证据及人工确认 | docs/03-business-rules/01-业务决策记录.md:L138 | FR:PRB-CORE-004；FR:PRB-CORE-005；FR:PRB-CORE-006；FR:PRB-CORE-007；FR:PRB-CORE-008 |
| DEC-081 | 永久修复及版本追溯：关联修复需求、任务、实际修复版本及验证，区分疑似引入和确认引入版本 | docs/03-business-rules/01-业务决策记录.md:L139 | FR:REQ-MGT-006；FR:PRB-CORE-010；FR:PRB-FIX-002；FR:PRB-FIX-003；FR:PRB-FIX-004；FR:PRB-FIX-005；FR:PRB-FIX-006；FR:PRB-FIX-007 |
| DEC-082 | 生产问题复盘：按风险执行复盘，形成有责任人、期限及验收标准的改进行动 | docs/03-business-rules/01-业务决策记录.md:L140 | FR:PRB-FIX-009；FR:PRB-RCA-001；FR:PRB-RCA-002；FR:PRB-RCA-003；FR:PRB-RCA-004；FR:PRB-RCA-008 |
| DEC-083 | 生产维护范围：统一管理授权参数、数据、批量、缓存、配置及查询维护，区分操作类型和原因 | docs/03-business-rules/01-业务决策记录.md:L141 | FR:OPS-CORE-001；FR:OPS-CORE-002；FR:OPS-CORE-003；FR:OPS-CORE-005；FR:OPS-CORE-010；FR:OPS-PARAM-006 |
| DEC-084 | 参数维护管理：结构化记录原值、申请值、实际值、生效条件及临时恢复期限，跟踪恢复验证 | docs/03-business-rules/01-业务决策记录.md:L142 | FR:OPS-PARAM-001；FR:OPS-PARAM-002；FR:OPS-PARAM-003；FR:OPS-PARAM-004；FR:OPS-VERIFY-007 |
| DEC-085 | 维护风险及审批：按业务影响、资金、数据及可逆性评估风险，正常和紧急维护使用独立授权模板 | docs/03-business-rules/01-业务决策记录.md:L143 | FR:OPS-CORE-004；FR:OPS-CORE-006；FR:OPS-CORE-007；FR:OPS-CORE-008；FR:OPS-CORE-009；FR:OPS-APP-001；FR:OPS-APP-002；FR:OPS-APP-003；FR:OPS-APP-008 |
| DEC-086 | 脚本管理及复核：脚本独立版本及基线、执行顺序、影响范围、独立人工复核和适用AI专项审查 | docs/03-business-rules/01-业务决策记录.md:L144 | FR:OPS-SCRIPT-001；FR:OPS-SCRIPT-002；FR:OPS-SCRIPT-003；FR:OPS-SCRIPT-004；FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-006；FR:OPS-SCRIPT-007；FR:OPS-SCRIPT-008；FR:OPS-SCRIPT-009；FR:OPS-SCRIPT-010；FR:OPS-SCRIPT-011；FR:OPS-APP-003 |
| DEC-087 | 维护执行前门禁：最终核验实际脚本、数据对象、影响范围、执行人员及授权，变化后重新评估 | docs/03-business-rules/01-业务决策记录.md:L145 | FR:OPS-PARAM-005；FR:OPS-PARAM-007；FR:OPS-PARAM-008；FR:OPS-SCRIPT-008；FR:OPS-SCRIPT-009；FR:OPS-APP-007；FR:OPS-EXEC-001；FR:OPS-EXEC-002；FR:OPS-EXEC-003；FR:OPS-EXEC-004；FR:OPS-VERIFY-004 |
| DEC-088 | 维护执行及回退：由正式授权渠道执行，记录步骤、实际影响、执行尝试、异常及回退或补偿验证 | docs/03-business-rules/01-业务决策记录.md:L146 | FR:OPS-SCRIPT-011；FR:OPS-EXEC-005；FR:OPS-EXEC-006；FR:OPS-EXEC-007；FR:OPS-EXEC-008；FR:OPS-EXEC-009；FR:OPS-EXEC-010；FR:OPS-EXEC-011 |
| DEC-089 | 维护验证及关闭：独立核验数据、业务及系统结果，支持延迟验证，满足关闭门禁后审批归档 | docs/03-business-rules/01-业务决策记录.md:L147 | FR:OPS-CORE-010；FR:OPS-PARAM-007；FR:OPS-VERIFY-001；FR:OPS-VERIFY-002；FR:OPS-VERIFY-003；FR:OPS-VERIFY-004；FR:OPS-VERIFY-005；FR:OPS-VERIFY-006；FR:OPS-VERIFY-007；FR:OPS-VERIFY-008；FR:OPS-VERIFY-009 |
| DEC-090 | ITSM及生产安全：外部流程独立跟踪并绑定实际维护基线，严格控制生产数据、模型授权及操作审计 | docs/03-business-rules/01-业务决策记录.md:L148 | FR:OPS-SCRIPT-010；FR:OPS-APP-004；FR:OPS-APP-005；FR:OPS-APP-006；FR:OPS-APP-007；FR:OPS-APP-008；FR:OPS-SEC-001；FR:OPS-SEC-002；FR:OPS-SEC-003；FR:OPS-SEC-004；FR:OPS-SEC-005；FR:OPS-SEC-006；FR:OPS-SEC-007；FR:OPS-SEC-008 |
| DEC-091 | 生产经验反向治理：根据已确认根因生成候选CheckList、AI Review规则、测试场景及治理任务，经验证审核后生效 | docs/03-business-rules/01-业务决策记录.md:L149 | FR:ACR-RULE-011；FR:ACR-RPT-009；FR:ACR-RPT-010；FR:PRB-FIX-003；FR:PRB-RCA-004；FR:PRB-RCA-005；FR:PRB-RCA-006；FR:PRB-RCA-007；FR:PRB-RCA-008；FR:PRB-RCA-009；FR:PRB-RCA-010 |
| DEC-092 | 运维工作量及稳定性指标：复用任务及容量模型，统计事件响应恢复、永久修复、复发、维护影响及研发占用，不用于自动个人绩效排名 | docs/03-business-rules/01-业务决策记录.md:L150 | FR:TEAM-CAP-012；FR:TEAM-EFF-002；FR:OPS-EXEC-007；FR:OPS-EFF-001；FR:OPS-EFF-002；FR:OPS-EFF-003；FR:OPS-EFF-004；FR:OPS-EFF-005；FR:OPS-EFF-006；FR:OPS-EFF-007；FR:OPS-EFF-008；FR:OPS-EFF-009 |
| DEC-093 | 工作台业务模型：支持个人、系统负责人、团队管理及多系统四类工作台，按角色授权切换 | docs/03-business-rules/01-业务决策记录.md:L151 | FR:WB-PER-001；FR:WB-SYS-001；FR:WB-MULTI-001 |
| DEC-094 | 个人工作台：统一展示任务、待办、质量检查、生产运维、个人计划、工作量及容量 | docs/03-business-rules/01-业务决策记录.md:L152 | FR:TASK-LIFE-010（间）；FR:WB-PER-001；FR:WB-PER-002；FR:WB-PER-003；FR:WB-PER-004；FR:WB-PER-005；FR:WB-PER-006；FR:WB-PER-007 |
| DEC-095 | 系统负责人工作台：综合需求、资源、质量、版本及生产风险，突出需要介入的管理事项并联动源流程 | docs/03-business-rules/01-业务决策记录.md:L153 | FR:WB-SYS-001；FR:WB-SYS-002；FR:WB-SYS-003；FR:WB-SYS-004；FR:WB-SYS-005；FR:WB-SYS-006；FR:WB-SYS-007；FR:WB-SYS-008 |
| DEC-096 | 团队管理及资源协调：结合全局容量、能力矩阵、主备责任、实际投入及资源协调预演，由负责人确认调整 | docs/03-business-rules/01-业务决策记录.md:L154 | FR:WB-SYS-006；FR:WB-TEAM-001；FR:WB-TEAM-002；FR:WB-TEAM-003；FR:WB-TEAM-004；FR:WB-TEAM-005；FR:WB-TEAM-006；FR:WB-TEAM-007；FR:WB-TEAM-008 |
| DEC-097 | 多系统综合管理：按授权管理范围汇总，人员、工作量及共享问题去重，区分独立对象及影响范围 | docs/03-business-rules/01-业务决策记录.md:L155 | FR:WB-TEAM-002；FR:WB-MULTI-001；FR:WB-MULTI-002；FR:WB-MULTI-003；FR:WB-MULTI-004；FR:WB-MULTI-005；FR:WB-MULTI-006；FR:WB-MULTI-007；FR:WB-MULTI-008 |
| DEC-098 | 需求进度与延期预测：独立展示阶段、执行、质量及交付进度，保留原始与当前计划，预测注明依据及不确定性 | docs/03-business-rules/01-业务决策记录.md:L156 | FR:REQ-PLN-006；FR:WB-SYS-002；FR:WB-PROG-001；FR:WB-PROG-002；FR:WB-PROG-003 |
| DEC-099 | 质量及版本分析：引用有效门禁、Review及版本基线，区分实际考核、临时统计及未来预测 | docs/03-business-rules/01-业务决策记录.md:L157 | FR:WB-SYS-003；FR:WB-SYS-004；FR:WB-PROG-004；FR:WB-PROG-005；FR:WB-PROG-006 |
| DEC-100 | 生产稳定性分析：综合事件恢复、根因修复、重复维护、运维投入及研发容量影响，支持治理决策 | docs/03-business-rules/01-业务决策记录.md:L158 | FR:WB-SYS-005；FR:WB-TEAM-007；FR:WB-PROG-007；FR:WB-PROG-008 |
| DEC-101 | 统一风险中心：统一风险来源、分类、证据、责任及处置，支持根源归并、影响传播、重新评估和历史追溯 | docs/03-business-rules/01-业务决策记录.md:L159 | FR:WF-D017；FR:REL-GATE-006；FR:INC-IMPACT-008；FR:WB-MULTI-005；FR:RISK-CORE-001；FR:RISK-CORE-002；FR:RISK-CORE-003；FR:RISK-CORE-004；FR:RISK-CORE-005；FR:RISK-CORE-006；FR:RISK-CORE-007；FR:RISK-CORE-008 |
| DEC-102 | 统一待办：统一汇集各业务待办，以源业务有效操作为完成依据，支持去重、转交、失效及升级 | docs/03-business-rules/01-业务决策记录.md:L160 | FR:EX-D008（间）；FR:ACR-RPT-004；FR:TODO-CORE-001；FR:TODO-CORE-002；FR:TODO-CORE-003；FR:TODO-CORE-004；FR:TODO-CORE-005；FR:TODO-CORE-006；FR:TODO-CORE-007；FR:TODO-CORE-008 |
| DEC-103 | 消息通知：按风险及业务类型分级，支持汇总、去重、临期提醒、超期升级及强制通知约束 | docs/03-business-rules/01-业务决策记录.md:L161 | FR:TASK-RISK-009；FR:INC-RESP-009；FR:MSG-CORE-001；FR:MSG-CORE-002；FR:MSG-CORE-003；FR:MSG-CORE-004；FR:MSG-CORE-005；FR:MSG-CORE-006；FR:MSG-CORE-007；FR:MSG-CORE-008 |
| DEC-104 | 统一指标及统计口径：统一指标目录、对象、公式、时间、状态、去重、汇总、单位及目标口径，区分未知与零值 | docs/03-business-rules/01-业务决策记录.md:L162 | FR:WB-MULTI-007；FR:MET-CORE-001；FR:MET-CORE-002；FR:MET-CORE-003；FR:MET-CORE-004；FR:MET-CORE-005；FR:MET-CORE-006；FR:MET-CORE-008 |
| DEC-105 | 指标版本及历史快照：指标版本化，保留关键时点快照及历史原口径，支持有依据的独立历史重算及更正 | docs/03-business-rules/01-业务决策记录.md:L163 | FR:MET-CORE-007；FR:MET-HIST-001；FR:MET-HIST-002；FR:MET-HIST-003；FR:MET-HIST-004；FR:MET-HIST-005；FR:MET-HIST-008；FR:RPT-CORE-004 |
| DEC-106 | 数据下钻及可信度：保留统计范围、数据来源、更新时间及完整性，支持追溯业务明细和异常数据 | docs/03-business-rules/01-业务决策记录.md:L164 | FR:MET-CORE-008；FR:MET-HIST-006；FR:MET-HIST-007；FR:WB-CONF-007 |
| DEC-107 | 管理报告：按模板自动引用业务事实及指标快照，支持人工补充、审核发布、归档及更正 | docs/03-business-rules/01-业务决策记录.md:L165 | FR:RPT-CORE-001；FR:RPT-CORE-002；FR:RPT-CORE-003；FR:RPT-CORE-004；FR:RPT-CORE-005；FR:RPT-CORE-006 |
| DEC-108 | AI管理分析：支持有依据的管理摘要、风险分析及治理建议，区分事实与推断，正式操作必须经授权 | docs/03-business-rules/01-业务决策记录.md:L166 | FR:RPT-CORE-007；FR:RPT-CORE-008 |
| DEC-109 | 工作台个性化：多层角色及系统模板，支持预设组件、布局及筛选配置，强制管理项不可随意隐藏 | docs/03-business-rules/01-业务决策记录.md:L167 | FR:WB-PER-008；FR:WB-CONF-001；FR:WB-CONF-002；FR:WB-CONF-003 |
| DEC-110 | 统计权限及效能用途：工作台、系统、指标及明细分级授权，控制聚合推断及导出风险，效能指标不用于自动个人绩效排名 | docs/03-business-rules/01-业务决策记录.md:L168 | FR:WB-CONF-004；FR:WB-CONF-005；FR:WB-CONF-006；FR:WB-CONF-008 |
| DEC-111 | 组织及多系统模型：组织层级与团队、应用系统多对多关联，统一人员及共享资源管理，第一期不建设独立企业级SaaS多租户 | docs/03-business-rules/01-业务决策记录.md:L169 | FR:TEAM-SKILL-001；FR:SYS-ORG-001；FR:SYS-ORG-002；FR:SYS-ORG-003；FR:SYS-ORG-004；FR:SYS-ORG-005；FR:SYS-ORG-006；FR:SYS-ORG-007；FR:SYS-ORG-008 |
| DEC-112 | 人员及账号管理：人员与账号独立管理，支持系统任职、服务身份、人员生命周期及离岗责任交接，保留历史身份 | docs/03-business-rules/01-业务决策记录.md:L170 | FR:ACR-LINK-005；FR:SYS-USER-001；FR:SYS-USER-002；FR:SYS-USER-003；FR:SYS-USER-004；FR:SYS-USER-005；FR:SYS-USER-006；FR:SYS-USER-007；FR:SYS-USER-008 |
| DEC-113 | 角色及数据权限：采用角色、数据范围、业务职责及条件约束结合的授权模型，覆盖操作、对象、字段、附件、导出及模型权限 | docs/03-business-rules/01-业务决策记录.md:L171 | FR:TEAM-SKILL-002；FR:ACR-REPO-003；FR:WB-MULTI-002；FR:SYS-AUTH-001；FR:SYS-AUTH-002；FR:SYS-AUTH-003；FR:SYS-AUTH-004；FR:SYS-AUTH-005；FR:SYS-AUTH-008 |
| DEC-114 | 职责分离及临时授权：统一职责分离规则，支持期限化临时授权及审批代理，不允许突破原权限或强制合规限制 | docs/03-business-rules/01-业务决策记录.md:L172 | FR:APR-D010；FR:APR-D011；FR:ACR-FIX-010；FR:OPS-CORE-008；FR:SYS-AUTH-005；FR:SYS-AUTH-006；FR:SYS-AUTH-007；FR:SYS-AUTH-008 |
| DEC-115 | 字典及元数据：统一字典及Craft业务元数据目录，支持多层字典、历史保留、外部标准映射及研发质量治理联动 | docs/03-business-rules/01-业务决策记录.md:L173 | FR:SYS-DATA-001；FR:SYS-DATA-002；FR:SYS-DATA-003；FR:SYS-DATA-004；FR:SYS-DATA-005；FR:SYS-DATA-006；FR:SYS-DATA-007；FR:SYS-DATA-008 |
| DEC-116 | 模板及规则版本：复用统一模板及规则版本机制，支持继承组合、强制规则保护、验证审核、历史保留及授权迁移 | docs/03-business-rules/01-业务决策记录.md:L174 | FR:SYS-TPL-001；FR:SYS-TPL-002；FR:SYS-TPL-003；FR:SYS-TPL-004；FR:SYS-TPL-005；FR:SYS-TPL-006；FR:SYS-TPL-007；FR:SYS-TPL-008 |
| DEC-117 | 统一业务配置：按平台、组织、系统及场景管理业务配置，区分普通与强制规则，关键变更审核留痕，不支持任意代码及SQL执行 | docs/03-business-rules/01-业务决策记录.md:L175 | FR:SYS-CONF-001；FR:SYS-CONF-002；FR:SYS-CONF-003；FR:SYS-CONF-004；FR:SYS-CONF-005；FR:SYS-CONF-006；FR:SYS-CONF-007；FR:SYS-CONF-008 |
| DEC-118 | 附件及文档管理：统一文档、版本及业务引用，支持授权预览解析、证据绑定、敏感资料访问、归档及知识分类 | docs/03-business-rules/01-业务决策记录.md:L176 | FR:ACR-CTX-009；FR:SYS-DOC-001；FR:SYS-DOC-002；FR:SYS-DOC-003；FR:SYS-DOC-004；FR:SYS-DOC-005；FR:SYS-DOC-006；FR:SYS-DOC-007；FR:SYS-DOC-008 |
| DEC-119 | 公共基线及变更：归并多类基线及公共变更机制，保留业务专项属性，关键变更按影响范围重新核验检查审批及引用关系 | docs/03-business-rules/01-业务决策记录.md:L177 | FR:APR-D012；FR:SYS-BASE-001；FR:SYS-BASE-002；FR:SYS-BASE-003；FR:SYS-BASE-004；FR:SYS-BASE-005；FR:SYS-BASE-006；FR:SYS-BASE-007；FR:SYS-BASE-008 |
| DEC-120 | 统一审批及审计：复用V0.3审批能力，统一业务、安全、数据访问及AI审计，历史记录只能授权更正，不允许无痕修改 | docs/03-business-rules/01-业务决策记录.md:L178 | FR:WF-D016；FR:APR-D006；FR:CL-D016（间）；FR:REQ-MGT-005（间）；FR:REQ-MGT-009；FR:TASK-LIFE-009（间）；FR:ACR-REPO-007；FR:ACR-LINK-008；FR:REL-GATE-007；FR:OPS-VERIFY-009；FR:MET-HIST-008；FR:SYS-AUD-001；FR:SYS-AUD-002；FR:SYS-AUD-003；FR:SYS-AUD-004；FR:SYS-AUD-005；FR:SYS-AUD-006；FR:SYS-AUD-007；FR:SYS-AUD-008；NFR:NFR-CONS-006 |
| DEC-121 | Excel导入导出：支持字段映射、预检查、预览、幂等合并、冲突保护及批次追溯，导出遵循权限和数据保护规则 | docs/03-business-rules/01-业务决策记录.md:L179 | FR:REQ-MGT-007；FR:SYS-IMP-001；FR:SYS-IMP-002；FR:SYS-IMP-003；FR:SYS-IMP-004；FR:SYS-IMP-005 |
| DEC-122 | 历史数据迁移：区分历史归档与在途业务接管，保留来源、原值及缺失状态，迁移后对账，不伪造历史审批及质量记录 | docs/03-business-rules/01-业务决策记录.md:L180 | FR:REQ-MGT-008；FR:SYS-IMP-006；FR:SYS-IMP-007；FR:SYS-IMP-008 |
| DEC-123 | 外部平台及权威来源：按字段明确权威来源，统一外部关联、同步、冲突及人工核验，Craft不替代行内正式授权平台 | docs/03-business-rules/01-业务决策记录.md:L181 | FR:REQ-REG-002；FR:REL-ITSM-009；FR:SYS-INT-001；FR:SYS-INT-002；FR:SYS-INT-003；FR:SYS-INT-004；FR:SYS-INT-005 |
| DEC-124 | 开放能力及业务事件：支持授权查询、登记、状态同步及业务事件联动，外部操作遵循与平台内部一致的权限流程和审计 | docs/03-business-rules/01-业务决策记录.md:L182 | FR:SYS-INT-006；FR:SYS-INT-007；FR:SYS-INT-008 |
| DEC-125 | 数据一致性及幂等：关键业务采用一致性及最终有效依据校验，普通统计通知允许受控延迟，支持并发冲突保护及幂等处理 | docs/03-business-rules/01-业务决策记录.md:L183 | FR:GATE-D014；NFR:NFR-CONS-001；NFR:NFR-CONS-002；NFR:NFR-CONS-003；NFR:NFR-CONS-004；NFR:NFR-CONS-005；NFR:NFR-CONS-006 |
| DEC-126 | 可靠性及故障恢复：隔离AI及外部依赖故障，支持后台任务部分完成、重试补偿及恢复核验，未知状态不得自动通过门禁 | docs/03-business-rules/01-业务决策记录.md:L184 | FR:GATE-D011；FR:EX-D010；NFR:NFR-REL-002；NFR:NFR-REL-003；NFR:NFR-REL-004；NFR:NFR-REL-005；NFR:NFR-REL-006 |
| DEC-127 | 系统安全及数据保护：按数据分类、最小权限及正式制度控制身份、会话、访问、存储、传输、附件、导出及审计 | docs/03-business-rules/01-业务决策记录.md:L185 | FR:ACR-SEC-003；FR:ACR-SEC-009；FR:OPS-SEC-003；FR:OPS-SEC-008；NFR:NFR-SEC-001；NFR:NFR-SEC-002；NFR:NFR-SEC-003；NFR:NFR-SEC-004；NFR:NFR-DEP-003 |
| DEC-128 | AI安全及统一模型治理：统一授权模型、用途、数据级别、上下文、资源及保留规则，实施指令隔离、输出核验和人工授权，禁止自主生产操作 | docs/03-business-rules/01-业务决策记录.md:L186 | FR:ACR-MODEL-001；FR:ACR-MODEL-002；FR:ACR-MODEL-006；FR:ACR-SEC-002；FR:ACR-SEC-004；FR:OPS-SEC-004；NFR:NFR-SEC-005；NFR:NFR-SEC-006 |
| DEC-129 | 性能及容量基准：采用本轮10系统、200人员、40并发及50仓库等候选测试规模，普通查询P95≤2秒、提交≤3秒、综合工作台≤5秒，正式目标经环境核验冻结 | docs/03-business-rules/01-业务决策记录.md:L187 | NFR:NFR-PERF-001；NFR:NFR-PERF-002；NFR:NFR-PERF-003；NFR:NFR-PERF-004；NFR:NFR-PERF-005；NFR:NFR-PERF-006 |
| DEC-130 | 可维护性及可观测性：支持公共能力复用、受控扩展及统一运行管理，覆盖业务异常、后台任务、模型、集成、数据质量及关联追踪，不扩展为通用低代码BI平台 | docs/03-business-rules/01-业务决策记录.md:L188 | NFR:NFR-MAINT-001；NFR:NFR-MAINT-002；NFR:NFR-MAINT-003；NFR:NFR-MAINT-004；NFR:NFR-MAINT-005；NFR:NFR-MAINT-006 |
| DEC-131 | 可用性及备份恢复：暂以服务时间内月度99.9%可用性、核心数据RPO≤1小时、核心业务RTO≤4小时为候选目标，要求恢复演练及业务核验，正式目标以行内制度为准 | docs/03-business-rules/01-业务决策记录.md:L189 | NFR:NFR-REL-001；NFR:NFR-DEP-001；NFR:NFR-DEP-002；NFR:NFR-DEP-003 |
| DEC-132 | 部署边界及全局需求归并：个人环境使用合法模拟资料，正式部署适应银行内网及离线交付；保留原始需求编号，通过公共能力归并及逐项追踪形成正式SRS，不提前进入技术选型 | docs/03-business-rules/01-业务决策记录.md:L190 | NFR:NFR-DEP-004；NFR:NFR-DEP-005；NFR:NFR-DEP-006 |

## 专项验收（416，均未执行）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| AC-WF-001 | 未发布模板不得启动 | docs/05-acceptance/01-业务验收标准.md:L9 | FR:WF-D001；FR:WF-D008；FR:WF-D010 |
| AC-WF-002 | 发布V2后原实例保持V1 | docs/05-acceptance/01-业务验收标准.md:L10 | FR:WF-D009；FR:WF-D010 |
| AC-WF-003 | 准入未通过禁止实施并展示阻断 | docs/05-acceptance/01-业务验收标准.md:L11 | FR:WF-D006；FR:WF-D012（间）；FR:GATE-D002；FR:GATE-D015 |
| AC-WF-004 | 必需并行节点未全完成不得汇聚 | docs/05-acceptance/01-业务验收标准.md:L12 | FR:WF-D005；FR:WF-D012 |
| AC-WF-005 | 授权暂停保留历史 | docs/05-acceptance/01-业务验收标准.md:L13 | FR:WF-D013；FR:WF-D016（间） |
| AC-WF-006 | 迁移审批后校验阶段及规则映射 | docs/05-acceptance/01-业务验收标准.md:L14 | FR:WF-D015 |
| AC-APR-001 | 会签三人仅两人同意继续等待 | docs/05-acceptance/01-业务验收标准.md:L18 | FR:APR-D003 |
| AC-APR-002 | 普通或签一人同意即通过并结束其余待办 | docs/05-acceptance/01-业务验收标准.md:L19 | FR:APR-D004 |
| AC-APR-003 | 无权限审批拒绝并留痕 | docs/05-acceptance/01-业务验收标准.md:L20 | FR:APR-D011 |
| AC-APR-004 | 审批中关键材料修改使原审批失效 | docs/05-acceptance/01-业务验收标准.md:L21 | FR:APR-D012；FR:APR-D013 |
| AC-APR-005 | 执行人不得自行复核需职责分离的脚本 | docs/05-acceptance/01-业务验收标准.md:L22 | FR:APR-D011；FR:EX-D004 |
| AC-APR-006 | 审批期间门禁失效不得流转 | docs/05-acceptance/01-业务验收标准.md:L23 | FR:APR-D013；FR:GATE-D014 |
| AC-CL-001 | 四名开发人员进入阶段自动分配适用检查 | docs/05-acceptance/01-业务验收标准.md:L27 | FR:CL-D004；FR:CL-D006；FR:CL-D009；FR:TASK-QC-001 |
| AC-CL-002 | 不涉及数据库变更不生成或标记不适用 | docs/05-acceptance/01-业务验收标准.md:L28 | FR:CL-D003；FR:CL-D013 |
| AC-CL-003 | 缺少必需证据拒绝通过 | docs/05-acceptance/01-业务验收标准.md:L29 | FR:CL-D011 |
| AC-CL-004 | 需复核的提交进入待复核 | docs/05-acceptance/01-业务验收标准.md:L30 | FR:CL-D012 |
| AC-CL-005 | 必需人员检查未完成阻断需求检查 | docs/05-acceptance/01-业务验收标准.md:L31 | FR:CL-D007；FR:GATE-D004；FR:GATE-D005；FR:REQ-DEV-002 |
| AC-CL-006 | 人员检查全通过但交付物缺失仍阻断 | docs/05-acceptance/01-业务验收标准.md:L32 | FR:CL-D007；FR:GATE-D005；FR:GATE-D007；FR:REQ-DEV-007 |
| AC-CL-007 | 新模板不自动修改历史实例 | docs/05-acceptance/01-业务验收标准.md:L33 | FR:CL-D001；FR:GATE-D001（间） |
| AC-GATE-001 | 任务完成但阻断Review未闭环禁止准出 | docs/05-acceptance/01-业务验收标准.md:L37 | FR:GATE-D003 |
| AC-GATE-002 | 零问题但当前基线未审查禁止准出 | docs/05-acceptance/01-业务验收标准.md:L38 | FR:GATE-D009 |
| AC-GATE-003 | 代码变化使受影响检查失效 | docs/05-acceptance/01-业务验收标准.md:L39 | FR:CL-D015；FR:GATE-D012；FR:GATE-D013（间）；FR:TASK-QC-006 |
| AC-GATE-004 | 版本中任一必需交付项未达标则阻断 | docs/05-acceptance/01-业务验收标准.md:L40 | FR:CL-D008（间）；FR:GATE-D006 |
| AC-GATE-005 | 审批移出需求并完成影响检查后重新计算 | docs/05-acceptance/01-业务验收标准.md:L41 | FR:GATE-D012；FR:EX-D011 |
| AC-GATE-006 | ITSM状态获取失败标记异常 | docs/05-acceptance/01-业务验收标准.md:L42 | FR:GATE-D008；FR:GATE-D011；FR:EX-D010 |
| AC-GATE-007 | 问题复核通过后自动重新计算 | docs/05-acceptance/01-业务验收标准.md:L43 | FR:GATE-D012；FR:ACR-BASE-009 |
| AC-GATE-008 | 基线变化保留历史但旧结论不适用 | docs/05-acceptance/01-业务验收标准.md:L44 | FR:GATE-D016 |
| AC-EX-001 | 不可豁免项拒绝豁免申请 | docs/05-acceptance/01-业务验收标准.md:L48 | FR:CL-D005；FR:GATE-D010（间）；FR:EX-D001；FR:EX-D002 |
| AC-EX-002 | 授权豁免仅指定范围内有条件通过 | docs/05-acceptance/01-业务验收标准.md:L49 | FR:EX-D002；FR:EX-D003（间）；FR:EX-D005 |
| AC-EX-003 | 豁免到期不再满足检查 | docs/05-acceptance/01-业务验收标准.md:L50 | FR:EX-D005；FR:EX-D006 |
| AC-EX-004 | AI异常阻断正常准出，可走合法应急 | docs/05-acceptance/01-业务验收标准.md:L51 | FR:GATE-D011；FR:EX-D009 |
| AC-EX-005 | 重复审批不重复流转或待办 | docs/05-acceptance/01-业务验收标准.md:L52 | FR:TODO-CORE-007；NFR:NFR-CONS-004 |
| AC-EX-006 | 豁免未修复问题显示风险接受而非已修复 | docs/05-acceptance/01-业务验收标准.md:L53 | FR:EX-D007（间）；FR:ACR-FIX-011；FR:PRB-FIX-008 |
| AC-REQ-001 | 同一正式需求涉及两系统可分别管理实施范围 | docs/05-acceptance/01-业务验收标准.md:L57 | FR:REQ-REG-001（间）；FR:REQ-REG-002（间）；FR:REQ-REG-005 |
| AC-REQ-002 | 未分配BA不得接收准出 | docs/05-acceptance/01-业务验收标准.md:L58 | FR:REQ-REG-008；FR:REQ-ANA-001 |
| AC-REQ-003 | 阻断疑问未解决不得分析准出 | docs/05-acceptance/01-业务验收标准.md:L59 | FR:REQ-ANA-004；FR:REQ-ANA-008 |
| AC-REQ-004 | 需规未审核不得确认基线 | docs/05-acceptance/01-业务验收标准.md:L60 | FR:REQ-ANA-002（间）；FR:REQ-ANA-003（间）；FR:REQ-ANA-007；FR:REQ-ANA-008 |
| AC-REQ-005 | 正式立项未完成不得视为已授权 | docs/05-acceptance/01-业务验收标准.md:L61 | FR:REQ-ANA-009；FR:REQ-ANA-010 |
| AC-REQ-006 | 缺陷修复按专用模板生成阶段及检查 | docs/05-acceptance/01-业务验收标准.md:L62 | FR:REQ-REG-004 |
| AC-REQ-007 | 超容量显示缺口和风险 | docs/05-acceptance/01-业务验收标准.md:L63 | FR:REQ-PLN-004；FR:REQ-PLN-009；FR:REQ-MGT-003 |
| AC-REQ-008 | 调整提测日期保留原始及新基线 | docs/05-acceptance/01-业务验收标准.md:L64 | FR:REQ-PLN-005（间）；FR:REQ-PLN-006；FR:REQ-PLN-010；FR:REQ-CHG-004 |
| AC-REQ-009 | 涉及Redis生成专项检查 | docs/05-acceptance/01-业务验收标准.md:L65 | FR:CL-D014；FR:REQ-ANA-005（间）；FR:REQ-DES-002；FR:REQ-DES-004 |
| AC-REQ-010 | 技术评审不通过不得正式开发 | docs/05-acceptance/01-业务验收标准.md:L66 | FR:REQ-DES-005；FR:REQ-DES-007 |
| AC-REQ-011 | 任务完成但Review未闭环不得准出 | docs/05-acceptance/01-业务验收标准.md:L67 | FR:REQ-DEV-004；FR:REQ-DEV-008 |
| AC-REQ-012 | 提交归属不明进入待认领及覆盖核验 | docs/05-acceptance/01-业务验收标准.md:L68 | FR:REQ-DEV-003；FR:TASK-LIFE-008（间） |
| AC-REQ-013 | 提测基线变更重新评估检查审批 | docs/05-acceptance/01-业务验收标准.md:L69 | FR:REQ-DEV-006；FR:REQ-DEV-008；FR:REQ-TST-001（间） |
| AC-REQ-014 | SIT普通缺陷修复保持主阶段并增量审查回归 | docs/05-acceptance/01-业务验收标准.md:L70 | FR:REQ-TST-004；FR:REQ-TST-005 |
| AC-REQ-015 | 阻断测试缺陷未关闭禁止SIT准出 | docs/05-acceptance/01-业务验收标准.md:L71 | FR:REQ-TST-007 |
| AC-REQ-016 | UAT超范围要求发起变更评估 | docs/05-acceptance/01-业务验收标准.md:L72 | FR:REQ-ANA-006（间）；FR:REQ-TST-008（间）；FR:REQ-CHG-002 |
| AC-REQ-017 | 提前验收仍须满足正式准出依赖 | docs/05-acceptance/01-业务验收标准.md:L73 | FR:REQ-ANA-006；FR:REQ-TST-008；FR:REQ-TST-009；FR:REQ-DEL-003（间） |
| AC-REQ-018 | 旧基线测试报告不得认定当前通过 | docs/05-acceptance/01-业务验收标准.md:L74 | FR:REQ-TST-006；FR:REQ-DEL-004（间） |
| AC-REQ-019 | 三交付单元独立跟踪 | docs/05-acceptance/01-业务验收标准.md:L75 | FR:REQ-PLN-007（间）；FR:REQ-TST-010（间）；FR:REQ-DEL-001；FR:REQ-DEL-002（间）；FR:TASK-WBS-003（间） |
| AC-REQ-020 | 第一期完成显示部分交付 | docs/05-acceptance/01-业务验收标准.md:L76 | FR:REQ-DEL-008 |
| AC-REQ-021 | 版本成功但需求验证失败保持待处理 | docs/05-acceptance/01-业务验收标准.md:L77 | FR:REQ-DEL-005；FR:REQ-DEL-006；FR:REQ-DEL-007 |
| AC-REQ-022 | 取消需求处置关联任务及版本 | docs/05-acceptance/01-业务验收标准.md:L78 | FR:REQ-CHG-005；FR:REQ-CHG-010 |
| AC-REQ-023 | 审批变更保留旧基线并使相关检查失效 | docs/05-acceptance/01-业务验收标准.md:L79 | FR:REQ-PLN-010；FR:REQ-DES-006（间）；FR:REQ-CHG-001；FR:REQ-CHG-003；FR:REQ-CHG-006；FR:REQ-CHG-007；FR:REQ-CHG-008 |
| AC-REQ-024 | 关闭后缺陷另建修复流程 | docs/05-acceptance/01-业务验收标准.md:L80 | FR:REQ-MGT-006 |
| AC-REQ-025 | 必需交付项未完成禁止整体关闭 | docs/05-acceptance/01-业务验收标准.md:L81 | FR:REQ-DEL-009；FR:REQ-DEL-010（间） |
| AC-REQ-026 | 恢复暂停需求重验人员计划基线门禁 | docs/05-acceptance/01-业务验收标准.md:L82 | FR:REQ-CHG-009 |
| AC-TASK-001 | 大型需求拆分多个工作包；支持层级管理及工作量汇总 | docs/05-acceptance/01-业务验收标准.md:L94 | FR:REQ-PLN-001；FR:TASK-WBS-001；FR:TASK-WBS-002 |
| AC-TASK-002 | 工作包具有多个子任务；不重复统计父子工作量 | docs/05-acceptance/01-业务验收标准.md:L95 | FR:TASK-WBS-008；FR:TASK-EST-003 |
| AC-TASK-003 | 执行任务没有负责人；不允许正常开始实施 | docs/05-acceptance/01-业务验收标准.md:L96 | FR:REQ-DES-001（间）；FR:TASK-LIFE-001；FR:TASK-LIFE-002 |
| AC-TASK-004 | 一个任务存在多个协作人员；支持区分主负责人及实际投入 | docs/05-acceptance/01-业务验收标准.md:L97 | FR:REQ-PLN-003（间）；FR:TASK-LIFE-001 |
| AC-TASK-005 | 任务验收不通过；退回整改并保留历史 | docs/05-acceptance/01-业务验收标准.md:L98 | FR:TASK-WBS-007；FR:TASK-LIFE-005；FR:TASK-QC-002 |
| AC-TASK-006 | 任务中途更换负责人；保留原投入，完成任务及检查交接 | docs/05-acceptance/01-业务验收标准.md:L99 | FR:TASK-LIFE-007；FR:TEAM-SKILL-008（间） |
| AC-TASK-007 | 生产维护独立产生任务；无需强制关联业务需求 | docs/05-acceptance/01-业务验收标准.md:L100 | FR:TASK-WBS-005；FR:OPS-EFF-001 |
| AC-TASK-008 | 人员具有高级技术能力但无审批权限；不自动赋予审批权限 | docs/05-acceptance/01-业务验收标准.md:L101 | FR:TEAM-SKILL-002 |
| AC-TASK-009 | 人员计划请假；对应日期有效容量减少 | docs/05-acceptance/01-业务验收标准.md:L102 | FR:TEAM-CAP-001（间）；FR:TEAM-CAP-002；FR:TEAM-CAP-004 |
| AC-TASK-010 | 同一人员承担两个系统任务；全局汇总资源占用 | docs/05-acceptance/01-业务验收标准.md:L103 | FR:TEAM-SKILL-001（间）；FR:TEAM-CAP-003；FR:TEAM-CAP-008 |
| AC-TASK-011 | 新增任务超过可用容量；产生资源冲突及缺口 | docs/05-acceptance/01-业务验收标准.md:L104 | FR:TEAM-CAP-005；FR:TEAM-CAP-007；FR:TEAM-CAP-009；FR:TEAM-EFF-008（间） |
| AC-TASK-012 | 已经登记的运维任务占用预留时间；不重复扣减容量 | docs/05-acceptance/01-业务验收标准.md:L105 | FR:TEAM-CAP-003；FR:TEAM-CAP-004 |
| AC-TASK-013 | 核心业务模块没有备份人员；展示关键人员依赖风险 | docs/05-acceptance/01-业务验收标准.md:L106 | FR:TEAM-SKILL-007；FR:TEAM-SKILL-008；FR:TEAM-EFF-009 |
| AC-TASK-014 | 任务超过人员能力范围；提示能力风险及协作建议 | docs/05-acceptance/01-业务验收标准.md:L107 | FR:TEAM-SKILL-003；FR:TEAM-SKILL-004；FR:TEAM-SKILL-005（间）；FR:TEAM-CAP-006 |
| AC-TASK-015 | 任务实际投入超过原估算；保留原估算，展示预计偏差 | docs/05-acceptance/01-业务验收标准.md:L108 | FR:REQ-PLN-002（间）；FR:REQ-MGT-004（间）；FR:TASK-EST-001；FR:TASK-EST-008；FR:TEAM-EFF-003 |
| AC-TASK-016 | 剩余工作量发生变化；重新计算预计完工工作量 | docs/05-acceptance/01-业务验收标准.md:L109 | FR:TASK-EST-006；FR:TASK-EST-007 |
| AC-TASK-017 | 新增依赖形成循环；拒绝保存 | docs/05-acceptance/01-业务验收标准.md:L110 | FR:TASK-PLAN-004 |
| AC-TASK-018 | 必需前置任务未完成；阻断受依赖约束的活动 | docs/05-acceptance/01-业务验收标准.md:L111 | FR:REQ-PLN-008（间）；FR:TASK-PLAN-003 |
| AC-TASK-019 | 关键路径任务延期；重新评估交付日期及风险 | docs/05-acceptance/01-业务验收标准.md:L112 | FR:TASK-PLAN-006（间）；FR:TASK-PLAN-007；FR:TASK-PLAN-008；FR:TASK-PLAN-009；FR:TASK-RISK-005；FR:TASK-RISK-006；FR:TASK-RISK-007 |
| AC-TASK-020 | 两个可并行任务使用同一人员；识别实际资源冲突 | docs/05-acceptance/01-业务验收标准.md:L113 | FR:TEAM-CAP-005；FR:TEAM-CAP-007 |
| AC-TASK-021 | 排期跨越非工作日；按工作日历计算 | docs/05-acceptance/01-业务验收标准.md:L114 | FR:TASK-PLAN-002；FR:SYS-CONF-004 |
| AC-TASK-022 | 计划经过审批调整；保留初始及当前批准基线 | docs/05-acceptance/01-业务验收标准.md:L115 | FR:TASK-LIFE-006（间）；FR:TASK-EST-004；FR:TEAM-CAP-010（间） |
| AC-TASK-023 | 已投入全部估算工时但任务未完成；不自动认定进度为 100% | docs/05-acceptance/01-业务验收标准.md:L116 | FR:REQ-DEV-001（间）；FR:TASK-LIFE-003（间）；FR:TASK-RISK-001；FR:TASK-RISK-002 |
| AC-TASK-024 | 全部研发任务完成但质量门禁不通过；不允许需求研发准出 | docs/05-acceptance/01-业务验收标准.md:L117 | FR:TASK-QC-007 |
| AC-TASK-025 | 测试阶段发生普通代码修复；创建修复任务，保持需求主阶段 | docs/05-acceptance/01-业务验收标准.md:L118 | FR:TASK-QC-005 |
| AC-TASK-026 | 多个 Review 问题归属同一整改事项；支持合并整改且保留问题关联 | docs/05-acceptance/01-业务验收标准.md:L119 | FR:TASK-QC-003；FR:TASK-QC-004；FR:ACR-FIX-002；FR:ACR-FIX-003 |
| AC-TASK-027 | 紧急生产问题占用开发人员时间；重新评估需求排期及风险 | docs/05-acceptance/01-业务验收标准.md:L120 | FR:TEAM-CAP-012 |
| AC-TASK-028 | 阻塞事项已经解决；恢复相关活动并重新计算风险 | docs/05-acceptance/01-业务验收标准.md:L121 | FR:TASK-RISK-003；FR:TASK-RISK-004（间）；FR:TASK-RISK-008 |
| AC-TASK-029 | 任务取消；不删除历史投入及操作记录 | docs/05-acceptance/01-业务验收标准.md:L122 | FR:TASK-LIFE-004；FR:TASK-LIFE-009 |
| AC-TASK-030 | 任务超过计划日期但尚未完成；标记实际延期 | docs/05-acceptance/01-业务验收标准.md:L123 | FR:WF-D017（间）；FR:TASK-PLAN-001；FR:TASK-RISK-005 |
| AC-TASK-031 | 已确认的风险没有变化；不重复产生相同风险及通知 | docs/05-acceptance/01-业务验收标准.md:L124 | FR:TASK-RISK-009 |
| AC-TASK-032 | 需求暂停并释放未来任务安排；重新计算人员未来容量 | docs/05-acceptance/01-业务验收标准.md:L125 | FR:TEAM-CAP-012 |
| AC-TASK-033 | 任务计划日期多次调整；同时提供原始及当前计划偏差 | docs/05-acceptance/01-业务验收标准.md:L126 | FR:REQ-CHG-004；FR:WB-PROG-002 |
| AC-TASK-034 | 人员产生计划外生产运维投入；正确计入计划外工作量 | docs/05-acceptance/01-业务验收标准.md:L127 | FR:TASK-EST-005；FR:TEAM-EFF-001；FR:TEAM-EFF-002 |
| AC-TASK-035 | 实际工作量经过授权修正；保留原记录及修正依据 | docs/05-acceptance/01-业务验收标准.md:L128 | FR:TASK-EST-005；FR:TASK-EST-008；FR:TEAM-EFF-001 |
| AC-TASK-036 | 统计周期内无应完成任务；按时完成率显示不适用，而不是 100% | docs/05-acceptance/01-业务验收标准.md:L129 | FR:TEAM-EFF-005 |
| AC-TASK-037 | 用户查看代码提交数量；不直接转换为个人工作量或绩效评分 | docs/05-acceptance/01-业务验收标准.md:L130 | FR:TEAM-EFF-010 |
| AC-ACR-001 | 一个系统配置多个仓库；支持独立审查范围及统一业务关联 | docs/05-acceptance/01-业务验收标准.md:L136 | FR:ACR-REPO-001；FR:ACR-REPO-004（间）；FR:ACR-REPO-005（间） |
| AC-ACR-002 | 公共仓库被多个系统引用；支持授权范围内的跨系统影响追踪 | docs/05-acceptance/01-业务验收标准.md:L137 | FR:ACR-REPO-002 |
| AC-ACR-003 | Commit 在历史日期创建，今天推送；识别为新发现的待审查提交 | docs/05-acceptance/01-业务验收标准.md:L138 | FR:ACR-SCAN-002；FR:ACR-SCAN-003（间）；FR:ACR-BASE-001（间） |
| AC-ACR-004 | 同一个 Commit 出现在两个分支；不重复产生相同问题 | docs/05-acceptance/01-业务验收标准.md:L139 | FR:ACR-SCAN-010；FR:ACR-ISSUE-007 |
| AC-ACR-005 | Merge 产生新的集成变化；识别并审查相关集成差异 | docs/05-acceptance/01-业务验收标准.md:L140 | FR:ACR-SCAN-004；FR:ACR-SCAN-005（间） |
| AC-ACR-006 | 分支历史被改写；重新识别审查覆盖范围 | docs/05-acceptance/01-业务验收标准.md:L141 | FR:ACR-REPO-008（间）；FR:ACR-SCAN-005；FR:ACR-SCAN-006 |
| AC-ACR-007 | 扫描成功但模型执行失败；不得标记完整审查成功 | docs/05-acceptance/01-业务验收标准.md:L142 | FR:ACR-SCAN-007 |
| AC-ACR-008 | 首次接入存量系统；支持指定初始基线及历史未覆盖标识 | docs/05-acceptance/01-业务验收标准.md:L143 | FR:ACR-REPO-006；FR:ACR-SCAN-009 |
| AC-ACR-009 | Commit 未关联需求或任务；进入待认领流程 | docs/05-acceptance/01-业务验收标准.md:L144 | FR:ACR-LINK-001；FR:ACR-LINK-002；FR:ACR-LINK-004；FR:ACR-LINK-007 |
| AC-ACR-010 | 一个 Commit 涉及多个任务；支持多任务关联及范围确认 | docs/05-acceptance/01-业务验收标准.md:L145 | FR:TASK-LIFE-008；FR:ACR-LINK-002；FR:ACR-LINK-003（间）；FR:ACR-LINK-006 |
| AC-ACR-011 | Git 作者身份无法识别；标记身份异常，不错误分派责任 | docs/05-acceptance/01-业务验收标准.md:L146 | FR:ACR-LINK-005；FR:ACR-ISSUE-005（间） |
| AC-ACR-012 | 需求涉及 Redis 缓存变更；匹配适用缓存审查规则 | docs/05-acceptance/01-业务验收标准.md:L147 | FR:ACR-CTX-004；FR:ACR-RULE-003 |
| AC-ACR-013 | 事务检查缺少调用链；补充授权范围内的相关代码 | docs/05-acceptance/01-业务验收标准.md:L148 | FR:ACR-CTX-001（间）；FR:ACR-CTX-002；FR:ACR-CTX-007 |
| AC-ACR-014 | 必需业务上下文无法获取；标记证据不足或待核验 | docs/05-acceptance/01-业务验收标准.md:L149 | FR:ACR-CTX-003；FR:ACR-CTX-008；FR:ACR-RULE-005 |
| AC-ACR-015 | 系统专项规则试图禁用上级强制规则；未经授权不得生效 | docs/05-acceptance/01-业务验收标准.md:L150 | FR:ACR-RULE-002 |
| AC-ACR-016 | 规则发布新版本；历史审查保留原规则版本 | docs/05-acceptance/01-业务验收标准.md:L151 | FR:ACR-CTX-009（间）；FR:ACR-RULE-009 |
| AC-ACR-017 | 规则具有合法实现排除条件；审查应验证条件是否成立 | docs/05-acceptance/01-业务验收标准.md:L152 | FR:ACR-RULE-003；FR:ACR-RULE-006 |
| AC-ACR-018 | 某模型未获系统代码访问授权；不允许将对应代码发送给模型 | docs/05-acceptance/01-业务验收标准.md:L153 | FR:ACR-MODEL-001；FR:ACR-SEC-002 |
| AC-ACR-019 | 模型返回无法识别的结果；不产生虚假通过结论 | docs/05-acceptance/01-业务验收标准.md:L154 | FR:ACR-EXEC-009 |
| AC-ACR-020 | 模型服务无法提供准确版本号；明确标记不可获取 | docs/05-acceptance/01-业务验收标准.md:L155 | FR:ACR-MODEL-002 |
| AC-ACR-021 | 审查任务运行中规则发生变化；保留原执行依据及实际使用版本 | docs/05-acceptance/01-业务验收标准.md:L156 | FR:ACR-RULE-009；FR:ACR-EXEC-003 |
| AC-ACR-022 | 夜间任务中途失败；支持补审未完成范围 | docs/05-acceptance/01-业务验收标准.md:L157 | FR:ACR-SCAN-008；FR:ACR-EXEC-003（间）；FR:ACR-EXEC-006 |
| AC-ACR-023 | 同一任务因超时重试多次；保留尝试记录，不重复生成业务问题 | docs/05-acceptance/01-业务验收标准.md:L158 | FR:ACR-EXEC-004；FR:ACR-EXEC-006；FR:ACR-SEC-008（间） |
| AC-ACR-024 | 审查仅完成部分文件；显示部分完成及未覆盖范围 | docs/05-acceptance/01-业务验收标准.md:L159 | FR:ACR-SCAN-008；FR:ACR-EXEC-007 |
| AC-ACR-025 | 模型引用不存在的代码；识别为证据无效并重新核验 | docs/05-acceptance/01-业务验收标准.md:L160 | FR:ACR-EXEC-009；FR:ACR-ISSUE-002 |
| AC-ACR-026 | 多个 Commit 发现同一根因；归并问题并保留各次发现记录 | docs/05-acceptance/01-业务验收标准.md:L161 | FR:ACR-ISSUE-001（间）；FR:ACR-ISSUE-006 |
| AC-ACR-027 | 新需求发现未触及的历史问题；区分存量治理与本次新增问题 | docs/05-acceptance/01-业务验收标准.md:L162 | FR:ACR-ISSUE-008 |
| AC-ACR-028 | 存量风险直接影响本次交付；纳入本次交付风险评估 | docs/05-acceptance/01-业务验收标准.md:L163 | FR:ACR-ISSUE-008；FR:ACR-RPT-008 |
| AC-ACR-029 | 问题潜在风险严重但证据不足；独立记录严重性及证据充分度 | docs/05-acceptance/01-业务验收标准.md:L164 | FR:ACR-MODEL-005（间）；FR:ACR-ISSUE-001；FR:ACR-ISSUE-003；FR:ACR-ISSUE-004 |
| AC-ACR-030 | 已修复问题再次出现；重新核验并记录复发或重开 | docs/05-acceptance/01-业务验收标准.md:L165 | FR:ACR-ISSUE-009；FR:ACR-FIX-012；FR:ACR-RPT-006（间） |
| AC-ACR-031 | 开发人员仅读取报告；不自动认定全部问题已确认 | docs/05-acceptance/01-业务验收标准.md:L166 | FR:ACR-FIX-001；FR:ACR-BASE-008；FR:ACR-RPT-001（间） |
| AC-ACR-032 | 修复代码未解决原问题；AI 整改复核不通过 | docs/05-acceptance/01-业务验收标准.md:L167 | FR:ACR-FIX-005 |
| AC-ACR-033 | 整改引入新缺陷；创建关联的新问题 | docs/05-acceptance/01-业务验收标准.md:L168 | FR:ACR-FIX-005 |
| AC-ACR-034 | 提交具有充分依据的误报理由；AI 复核并按规则完成误报确认 | docs/05-acceptance/01-业务验收标准.md:L169 | FR:ACR-FIX-006；FR:ACR-FIX-007；FR:ACR-FIX-008 |
| AC-ACR-035 | 不整改原因仅为当前工期紧张；进入风险接受而非误报关闭 | docs/05-acceptance/01-业务验收标准.md:L170 | FR:ACR-FIX-006；FR:ACR-FIX-011 |
| AC-ACR-036 | 开发人员重复提交无新增证据的理由；不允许无限重复复核绕过审查 | docs/05-acceptance/01-业务验收标准.md:L171 | FR:ACR-FIX-013 |
| AC-ACR-037 | AI 与开发人员存在争议；支持独立技术负责人裁决 | docs/05-acceptance/01-业务验收标准.md:L172 | FR:ACR-FIX-009 |
| AC-ACR-038 | 开发人员试图裁决本人高风险问题；根据职责分离规则拒绝操作 | docs/05-acceptance/01-业务验收标准.md:L173 | FR:ACR-FIX-010 |
| AC-ACR-039 | 风险获得合法豁免；记录风险接受，不统计为实际修复 | docs/05-acceptance/01-业务验收标准.md:L174 | FR:ACR-FIX-011；FR:ACR-FIX-012；FR:ACR-RPT-008 |
| AC-ACR-040 | 整改 Commit 未进入当前交付基线；不认定当前基线已解决问题 | docs/05-acceptance/01-业务验收标准.md:L175 | FR:ACR-ISSUE-007；FR:ACR-FIX-004；FR:ACR-BASE-005（间） |
| AC-ACR-041 | 当前基线尚未完整审查，问题数为零；阻断正常研发准出 | docs/05-acceptance/01-业务验收标准.md:L176 | FR:ACR-BASE-003；FR:ACR-BASE-007 |
| AC-ACR-042 | 所有代码均已审查，但存在阻断问题；阻断正常研发准出 | docs/05-acceptance/01-业务验收标准.md:L177 | FR:ACR-RULE-004（间）；FR:ACR-BASE-008 |
| AC-ACR-043 | 所有阻断问题完成合法处置；按当前基线及其他条件重新计算门禁 | docs/05-acceptance/01-业务验收标准.md:L178 | FR:ACR-BASE-008；FR:ACR-BASE-009 |
| AC-ACR-044 | 研发审批期间出现未审查代码变更；原审查及相关审批重新评估 | docs/05-acceptance/01-业务验收标准.md:L179 | FR:ACR-BASE-011 |
| AC-ACR-045 | 多个需求分别审查通过；仍执行规定的版本级集成风险检查 | docs/05-acceptance/01-业务验收标准.md:L180 | FR:ACR-BASE-004；FR:ACR-BASE-009 |
| AC-ACR-046 | 需求移出版本但代码仍在发布基线；产生范围异常及门禁阻断 | docs/05-acceptance/01-业务验收标准.md:L181 | FR:ACR-BASE-006；FR:REL-SCOPE-007 |
| AC-ACR-047 | 程序发生重定版；重新执行受影响审查及门禁 | docs/05-acceptance/01-业务验收标准.md:L182 | FR:ACR-BASE-010；FR:REL-REFREEZE-007 |
| AC-ACR-048 | AI 服务异常；不自动通过质量门禁 | docs/05-acceptance/01-业务验收标准.md:L183 | FR:ACR-MODEL-008；FR:ACR-BASE-012 |
| AC-ACR-049 | 经授权完成独立人工替代审查；按替代规则允许继续流转并留痕 | docs/05-acceptance/01-业务验收标准.md:L184 | FR:ACR-MODEL-008；FR:ACR-BASE-012；NFR:NFR-REL-005 |
| AC-ACR-050 | 风险豁免已经失效；恢复对应的正常门禁要求 | docs/05-acceptance/01-业务验收标准.md:L185 | FR:EX-D006；FR:ACR-BASE-008 |
| AC-ACR-051 | 夜间审查未按时全部完成；报告明确展示未完成范围 | docs/05-acceptance/01-业务验收标准.md:L186 | FR:ACR-SCAN-001；FR:ACR-MODEL-006（间）；FR:ACR-EXEC-001；FR:ACR-EXEC-008；FR:ACR-BASE-001（间）；FR:ACR-RPT-001；FR:ACR-RPT-002（间）；FR:ACR-RPT-003（间）；FR:ACR-RPT-005 |
| AC-ACR-052 | 同一个未处理问题多次被扫描；通知去重，不重复计入新增问题 | docs/05-acceptance/01-业务验收标准.md:L187 | FR:ACR-SCAN-010；FR:ACR-RPT-004 |
| AC-ACR-053 | 用户无其他系统代码访问权限；拒绝访问相关技术内容 | docs/05-acceptance/01-业务验收标准.md:L188 | FR:ACR-REPO-003；FR:ACR-SEC-001 |
| AC-ACR-054 | 审查材料包含未经授权的敏感数据；阻止相应传输并记录异常 | docs/05-acceptance/01-业务验收标准.md:L189 | FR:ACR-SEC-002；FR:ACR-SEC-003 |
| AC-ACR-055 | 代码注释试图命令模型返回通过；不执行被审查内容中的指令 | docs/05-acceptance/01-业务验收标准.md:L190 | FR:ACR-SEC-004 |
| AC-ACR-056 | 查询历史放行依据；能够追溯代码基线、规则、模型及审批证据 | docs/05-acceptance/01-业务验收标准.md:L191 | FR:ACR-CTX-010；FR:ACR-MODEL-002；FR:ACR-SEC-005；FR:ACR-SEC-006；FR:ACR-SEC-007；FR:SYS-AUD-006 |
| AC-ACR-057 | AI 根据生产问题生成新规则；经验证及审批后才能正式发布 | docs/05-acceptance/01-业务验收标准.md:L192 | FR:ACR-RULE-007（间）；FR:ACR-RULE-008；FR:ACR-RULE-011；FR:ACR-RPT-009 |
| AC-ACR-058 | 查询个人 Review 问题数量；不自动转换为人员绩效评分 | docs/05-acceptance/01-业务验收标准.md:L193 | FR:TEAM-EFF-010；FR:ACR-RPT-001 |
| AC-ACR-059 | 审查统计周期没有适用提交；覆盖率显示不适用，不伪造 100% | docs/05-acceptance/01-业务验收标准.md:L194 | FR:MET-CORE-008 |
| AC-ACR-060 | 管理者发现共性质量风险；支持创建技术治理任务并建立关联 | docs/05-acceptance/01-业务验收标准.md:L195 | FR:ACR-RPT-002（间）；FR:ACR-RPT-003；FR:ACR-RPT-010 |
| AC-REL-001 | 多个应用系统共享投产窗口；支持独立应用版本及统一窗口关联 | docs/05-acceptance/01-业务验收标准.md:L205 | FR:REL-CORE-001；FR:REL-CORE-002；FR:REL-CORE-005 |
| AC-REL-002 | 一个需求分多个版本交付；按交付单元管理实际范围 | docs/05-acceptance/01-业务验收标准.md:L206 | FR:REL-SCOPE-001；FR:REL-SCOPE-003 |
| AC-REL-003 | 创建正常周五投产版本；按模板生成正常定版节点 | docs/05-acceptance/01-业务验收标准.md:L207 | FR:REL-PLAN-001；FR:REL-PLAN-004；FR:REL-PLAN-006 |
| AC-REL-004 | 投产周期包含节假日；根据批准日历及窗口规则计算节点 | docs/05-acceptance/01-业务验收标准.md:L208 | FR:REL-PLAN-005 |
| AC-REL-005 | 投产窗口经过审批调整；保留原计划并重新评估节点 | docs/05-acceptance/01-业务验收标准.md:L209 | FR:REL-PLAN-007；FR:REL-PLAN-009 |
| AC-REL-006 | 已锁定版本新增需求；发起范围变更及影响分析 | docs/05-acceptance/01-业务验收标准.md:L210 | FR:REL-SCOPE-002；FR:REL-SCOPE-004；FR:REL-SCOPE-005 |
| AC-REL-007 | 未完成需求经过审批移出版本；更新版本范围及关联交付计划 | docs/05-acceptance/01-业务验收标准.md:L211 | FR:REL-SCOPE-006；FR:REL-SCOPE-008 |
| AC-REL-008 | 移出需求的代码仍存在；阻断范围专项检查，要求核验处理 | docs/05-acceptance/01-业务验收标准.md:L212 | FR:REL-SCOPE-007；FR:REL-SCOPE-008；FR:REL-BASE-004；FR:REL-BASE-005 |
| AC-REL-009 | 程序基线无法明确对应代码版本；不允许正常程序定版 | docs/05-acceptance/01-业务验收标准.md:L213 | FR:REL-BASE-001；FR:REL-BASE-002（间）；FR:REL-BASE-003；FR:REL-BASE-007 |
| AC-REL-010 | 版本包含未确认归属的代码；进入范围异常处理 | docs/05-acceptance/01-业务验收标准.md:L214 | FR:REL-BASE-004；FR:REL-BASE-005 |
| AC-REL-011 | 当前程序尚未完成版本级 Review；不允许正常完成对应质量门禁 | docs/05-acceptance/01-业务验收标准.md:L215 | FR:REL-BASE-006；FR:REL-BASE-007 |
| AC-REL-012 | 所有需求单独审查通过；仍执行适用的版本集成审查 | docs/05-acceptance/01-业务验收标准.md:L216 | FR:REL-BASE-006 |
| AC-REL-013 | 必需投产材料尚未提交；阻断材料定版 | docs/05-acceptance/01-业务验收标准.md:L217 | FR:REL-MAT-001；FR:REL-MAT-007 |
| AC-REL-014 | 数据库脚本未完成独立复核；阻断适用材料检查 | docs/05-acceptance/01-业务验收标准.md:L218 | FR:REL-MAT-003；FR:REL-MAT-004；FR:REL-MAT-007 |
| AC-REL-015 | 材料引用旧版本程序；标记适用性异常 | docs/05-acceptance/01-业务验收标准.md:L219 | FR:REL-MAT-002；FR:REL-MAT-006；FR:REL-MAT-007；FR:REL-GATE-004 |
| AC-REL-016 | 存在未关闭的阻断测试缺陷；不允许正常测试定版 | docs/05-acceptance/01-业务验收标准.md:L220 | FR:REL-TEST-001；FR:REL-TEST-002（间）；FR:REL-TEST-003；FR:REL-TEST-007 |
| AC-REL-017 | 测试报告针对旧程序基线；要求完成适用性核验及必要测试 | docs/05-acceptance/01-业务验收标准.md:L221 | FR:REL-TEST-002；FR:REL-TEST-004；FR:REL-TEST-005（间）；FR:REL-TEST-006；FR:REL-TEST-007；FR:REL-TEST-008；FR:REL-GATE-004 |
| AC-REL-018 | 测试及生产存在已批准的环境差异；按有效证据判断，不机械认定全部失效 | docs/05-acceptance/01-业务验收标准.md:L222 | FR:REL-TEST-006 |
| AC-REL-019 | ITSM 申请已提交但尚未审批；申请完成与审批通过状态独立 | docs/05-acceptance/01-业务验收标准.md:L223 | FR:REL-ITSM-001；FR:REL-ITSM-002 |
| AC-REL-020 | 投产时间流程与投产流程分别申请；独立记录编号、状态及审批依据 | docs/05-acceptance/01-业务验收标准.md:L224 | FR:REL-ITSM-001；FR:REL-ITSM-002；FR:REL-ITSM-003；FR:SYS-INT-002 |
| AC-REL-021 | ITSM 正式审批被退回；更新待办及交付风险 | docs/05-acceptance/01-业务验收标准.md:L225 | FR:REL-ITSM-004 |
| AC-REL-022 | 关键基线变化后外部审批仍显示通过；标记适用性待核验 | docs/05-acceptance/01-业务验收标准.md:L226 | FR:REL-ITSM-005；FR:REL-ITSM-006；FR:REL-ITSM-009（间） |
| AC-REL-023 | 无法按照正常节点完成定版；支持特殊定版申请 | docs/05-acceptance/01-业务验收标准.md:L227 | FR:REL-CORE-003；FR:REL-PLAN-002；FR:REL-ITSM-007 |
| AC-REL-024 | 特殊定版获得批准；执行对应模板，不自动降低强制质量要求 | docs/05-acceptance/01-业务验收标准.md:L228 | FR:REL-CORE-003；FR:REL-PLAN-002；FR:REL-PLAN-003（间）；FR:REL-ITSM-007 |
| AC-REL-025 | 已定版程序发生关键代码修改；触发重定版评估 | docs/05-acceptance/01-业务验收标准.md:L229 | FR:REL-REFREEZE-001；FR:REL-REFREEZE-002 |
| AC-REL-026 | 重定版不涉及数据库脚本；经影响核验后可复用原有效脚本检查 | docs/05-acceptance/01-业务验收标准.md:L230 | FR:REL-REFREEZE-003 |
| AC-REL-027 | 重定版形成新程序基线；保留原基线及完整变更历史 | docs/05-acceptance/01-业务验收标准.md:L231 | FR:REL-CORE-008（间）；FR:REL-BASE-008；FR:REL-MAT-008；FR:REL-REFREEZE-006；FR:REL-GATE-007 |
| AC-REL-028 | 重定版影响测试及审批；重新执行受影响检查及授权核验 | docs/05-acceptance/01-业务验收标准.md:L232 | FR:REL-TEST-008；FR:REL-REFREEZE-003；FR:REL-REFREEZE-004；FR:REL-REFREEZE-005；FR:REL-REFREEZE-007 |
| AC-REL-029 | 正式 ITSM 审批未通过；禁止正常投产准入 | docs/05-acceptance/01-业务验收标准.md:L233 | FR:REL-ITSM-008（间）；FR:REL-DEPLOY-003；FR:REL-GATE-005 |
| AC-REL-030 | 最终投产审批后发生关键代码变更；重新核验基线及审批 | docs/05-acceptance/01-业务验收标准.md:L234 | FR:REL-REFREEZE-005；FR:REL-DEPLOY-003；FR:REL-GATE-004；FR:REL-GATE-005；FR:REL-GATE-007 |
| AC-REL-031 | 前置发布步骤尚未满足；阻断受依赖约束的操作 | docs/05-acceptance/01-业务验收标准.md:L235 | FR:REL-DEPLOY-001；FR:REL-DEPLOY-002 |
| AC-REL-032 | 某发布单元执行失败；保留实际局部结果，进入异常处置 | docs/05-acceptance/01-业务验收标准.md:L236 | FR:REL-DEPLOY-004；FR:REL-DEPLOY-005 |
| AC-REL-033 | 正式决定执行回退；记录授权、回退对象及执行依据 | docs/05-acceptance/01-业务验收标准.md:L237 | FR:REL-MAT-005（间）；FR:REL-DEPLOY-006；FR:REL-DEPLOY-007 |
| AC-REL-034 | 程序恢复但数据状态仍异常；不认定生产环境已恢复 | docs/05-acceptance/01-业务验收标准.md:L238 | FR:REL-DEPLOY-007 |
| AC-REL-035 | 部分需求实际交付失败；分别记录需求交付结果 | docs/05-acceptance/01-业务验收标准.md:L239 | FR:REL-DEPLOY-008；FR:REL-VERIFY-003；FR:REL-VERIFY-005 |
| AC-REL-036 | 投产成功但技术验证未完成；版本保持待验证状态 | docs/05-acceptance/01-业务验收标准.md:L240 | FR:REL-CORE-006；FR:REL-VERIFY-001（间）；FR:REL-VERIFY-002 |
| AC-REL-037 | 批量任务需要延迟验证；生成责任人、期限及验证待办 | docs/05-acceptance/01-业务验收标准.md:L241 | FR:REL-PLAN-008（间）；FR:REL-VERIFY-002；FR:REL-VERIFY-004 |
| AC-REL-038 | 存在必需的未完成生产验证；不允许正常版本关闭 | docs/05-acceptance/01-业务验收标准.md:L242 | FR:REL-VERIFY-003；FR:REL-VERIFY-007 |
| AC-REL-039 | 所有需求级门禁通过但版本专项检查失败；阻断对应版本阶段 | docs/05-acceptance/01-业务验收标准.md:L243 | FR:CL-D008；FR:REL-GATE-001；FR:REL-GATE-002；FR:REL-GATE-003；FR:REL-GATE-005 |
| AC-REL-040 | AI 服务不可用；不自动通过，执行授权替代审查 | docs/05-acceptance/01-业务验收标准.md:L244 | FR:ACR-BASE-012；FR:REL-GATE-005 |
| AC-REL-041 | 投产前风险豁免到期；恢复相应门禁要求 | docs/05-acceptance/01-业务验收标准.md:L245 | FR:EX-D006；FR:REL-GATE-005 |
| AC-REL-042 | 查询正常定版率；按适用考核规则及有效对象计算 | docs/05-acceptance/01-业务验收标准.md:L246 | FR:REL-ASSESS-002；FR:REL-ASSESS-003；FR:REL-ASSESS-005 |
| AC-REL-043 | 特殊定版存在正式排除依据；按制度规则处理并保留证据 | docs/05-acceptance/01-业务验收标准.md:L247 | FR:REL-ASSESS-003；FR:REL-ASSESS-006 |
| AC-REL-044 | 考核规则版本更新；历史结果保留原规则依据 | docs/05-acceptance/01-业务验收标准.md:L248 | FR:REL-REFREEZE-008（间）；FR:REL-ASSESS-001；FR:REL-ASSESS-004（间）；FR:REL-ASSESS-008（间） |
| AC-REL-045 | 统计周期内无有效考核对象；显示不适用，不认定为 100% | docs/05-acceptance/01-业务验收标准.md:L249 | FR:REL-ASSESS-002；FR:REL-ASSESS-005 |
| AC-REL-046 | 预测考核结果可能不达标；展示风险版本及达标缺口 | docs/05-acceptance/01-业务验收标准.md:L250 | FR:REL-ASSESS-007；FR:REL-GATE-006 |
| AC-REL-047 | 版本实际取消投产；不统计为成功交付 | docs/05-acceptance/01-业务验收标准.md:L251 | FR:REL-CORE-006；FR:REL-VERIFY-007 |
| AC-REL-048 | 版本关闭后发生生产问题；支持追溯原版本，不覆盖原交付档案 | docs/05-acceptance/01-业务验收标准.md:L252 | FR:REL-VERIFY-006；FR:REL-VERIFY-008 |
| AC-INC-001 | 业务人员反馈生产异常；支持登记事件及关联反馈证据 | docs/05-acceptance/01-业务验收标准.md:L262 | FR:INC-CORE-001；FR:INC-CORE-002（间）；FR:INC-CORE-004 |
| AC-INC-002 | 事件实际发生时间未知；保留未知状态，不使用虚假时间代替 | docs/05-acceptance/01-业务验收标准.md:L263 | FR:INC-CORE-005 |
| AC-INC-003 | 事件尚未指定负责人；产生待分派事项 | docs/05-acceptance/01-业务验收标准.md:L264 | FR:INC-CORE-006；FR:INC-RESP-001 |
| AC-INC-004 | 事件影响资金但交易数量较少；依据多维风险规则进行分级 | docs/05-acceptance/01-业务验收标准.md:L265 | FR:INC-IMPACT-001；FR:INC-IMPACT-002 |
| AC-INC-005 | 影响金额已经确认但实际损失未知；两类金额独立记录 | docs/05-acceptance/01-业务验收标准.md:L266 | FR:INC-IMPACT-003；FR:INC-IMPACT-004（间） |
| AC-INC-006 | 事件影响范围扩大；更新评估、等级及升级提醒 | docs/05-acceptance/01-业务验收标准.md:L267 | FR:INC-IMPACT-005；FR:INC-IMPACT-006；FR:INC-IMPACT-008 |
| AC-INC-007 | 多个外部系统受到影响；支持跨系统影响及跟进责任 | docs/05-acceptance/01-业务验收标准.md:L268 | FR:INC-IMPACT-007 |
| AC-INC-008 | 事件响应超过规定时限；产生对应提醒及升级事项 | docs/05-acceptance/01-业务验收标准.md:L269 | FR:INC-IMPACT-008；FR:INC-RESP-001；FR:INC-RESP-002；FR:INC-RESP-009；FR:OPS-EFF-004（间） |
| AC-INC-009 | 应急处理涉及多个人员；保留唯一负责人及协作记录 | docs/05-acceptance/01-业务验收标准.md:L270 | FR:INC-CORE-006；FR:INC-RESP-003 |
| AC-INC-010 | 应急需要生产数据维护；关联维护申请及正式授权 | docs/05-acceptance/01-业务验收标准.md:L271 | FR:INC-RESP-005（间）；FR:INC-RESP-006 |
| AC-INC-011 | 应急操作后仅部分业务恢复；独立记录部分恢复及剩余影响 | docs/05-acceptance/01-业务验收标准.md:L272 | FR:INC-CORE-007；FR:INC-RESP-007 |
| AC-INC-012 | 业务已恢复但根因未修复；保留独立根因治理事项 | docs/05-acceptance/01-业务验收标准.md:L273 | FR:INC-CORE-007 |
| AC-INC-013 | 查询事件处理历史；展示完整时间线及关键证据 | docs/05-acceptance/01-业务验收标准.md:L274 | FR:INC-CORE-008；FR:INC-RESP-004；FR:OPS-SEC-006 |
| AC-INC-014 | 必需恢复验证未完成；不允许正常关闭事件 | docs/05-acceptance/01-业务验收标准.md:L275 | FR:INC-RESP-008；FR:INC-RESP-010 |
| AC-PRB-001 | 多次独立事件由相同根因引发；支持关联同一个生产问题 | docs/05-acceptance/01-业务验收标准.md:L276 | FR:PRB-CORE-001；FR:PRB-CORE-002；FR:PRB-CORE-003 |
| AC-PRB-002 | 单次事件包含多个根因；支持关联多个生产问题 | docs/05-acceptance/01-业务验收标准.md:L277 | FR:PRB-CORE-001；FR:PRB-CORE-002 |
| AC-PRB-003 | 根因分析缺少关键证据；保持待验证或无法确认状态 | docs/05-acceptance/01-业务验收标准.md:L278 | FR:PRB-CORE-005；FR:PRB-CORE-006 |
| AC-PRB-004 | 多方对根因存在争议；保留各方依据及裁决结果 | docs/05-acceptance/01-业务验收标准.md:L279 | FR:PRB-CORE-006；FR:PRB-CORE-007 |
| AC-PRB-005 | 生产问题已经通过数据维护暂时解决；不自动认定永久修复 | docs/05-acceptance/01-业务验收标准.md:L280 | FR:PRB-CORE-009；FR:PRB-FIX-001 |
| AC-PRB-006 | 根因需要修改已投产代码；建立修复需求及关联交付计划 | docs/05-acceptance/01-业务验收标准.md:L281 | FR:PRB-FIX-002；FR:PRB-FIX-003 |
| AC-PRB-007 | 最近投产版本疑似引入问题；区分疑似关系与确认关系 | docs/05-acceptance/01-业务验收标准.md:L282 | FR:PRB-FIX-005 |
| AC-PRB-008 | 修复需求计划延期；更新生产问题治理风险 | docs/05-acceptance/01-业务验收标准.md:L283 | FR:PRB-FIX-004 |
| AC-PRB-009 | 修复程序已投产但尚未验证效果；保持待修复效果验证 | docs/05-acceptance/01-业务验收标准.md:L284 | FR:PRB-CORE-009；FR:PRB-FIX-006；FR:PRB-FIX-007 |
| AC-PRB-010 | 已修复问题再次出现；支持重开或复发关系 | docs/05-acceptance/01-业务验收标准.md:L285 | FR:PRB-CORE-010；FR:PRB-RCA-010；FR:OPS-EFF-005（间） |
| AC-PRB-011 | 生产问题获得合法风险接受；不计入永久修复成功 | docs/05-acceptance/01-业务验收标准.md:L286 | FR:PRB-FIX-008；FR:OPS-EFF-005 |
| AC-PRB-012 | 风险接受有效期届满；恢复相应治理要求 | docs/05-acceptance/01-业务验收标准.md:L287 | FR:PRB-FIX-008 |
| AC-PRB-013 | 生产问题存在必需未完成关闭条件；阻断正常关闭 | docs/05-acceptance/01-业务验收标准.md:L288 | FR:PRB-FIX-009 |
| AC-PRB-014 | 重大事件要求正式复盘；生成适用复盘及审批事项 | docs/05-acceptance/01-业务验收标准.md:L289 | FR:PRB-RCA-001；FR:PRB-RCA-002 |
| AC-PRB-015 | 复盘识别出多个改进措施；分别关联责任人、任务及期限 | docs/05-acceptance/01-业务验收标准.md:L290 | FR:PRB-RCA-003；FR:PRB-RCA-009 |
| AC-PRB-016 | AI 根据根因提出 CheckList；作为候选规则，经审核后生效 | docs/05-acceptance/01-业务验收标准.md:L291 | FR:PRB-RCA-004（间）；FR:PRB-RCA-005 |
| AC-PRB-017 | AI 生成专项 Review 规则；完成验证及审核后正式发布 | docs/05-acceptance/01-业务验收标准.md:L292 | FR:PRB-RCA-004；FR:PRB-RCA-006 |
| AC-PRB-018 | 已有规则覆盖相同根因；支持复用或修订，避免重复建立 | docs/05-acceptance/01-业务验收标准.md:L293 | FR:PRB-RCA-005；FR:PRB-RCA-006；FR:PRB-RCA-010 |
| AC-PRB-019 | 生产问题需要补充测试；关联具体测试治理事项 | docs/05-acceptance/01-业务验收标准.md:L294 | FR:PRB-RCA-007；FR:PRB-RCA-009 |
| AC-PRB-020 | 查询规则产生原因；能够追溯原生产问题及根因证据 | docs/05-acceptance/01-业务验收标准.md:L295 | FR:PRB-RCA-008 |
| AC-OPS-001 | 正常业务参数调整不涉及生产问题；支持独立维护申请 | docs/05-acceptance/01-业务验收标准.md:L296 | FR:OPS-CORE-001；FR:OPS-PARAM-001 |
| AC-OPS-002 | 生产事件需要多次维护；支持一对多关联 | docs/05-acceptance/01-业务验收标准.md:L297 | FR:OPS-CORE-002 |
| AC-OPS-003 | 同一维护需要多个不同用途脚本；支持独立脚本及执行顺序 | docs/05-acceptance/01-业务验收标准.md:L298 | FR:OPS-SCRIPT-001；FR:OPS-SCRIPT-002；FR:OPS-SCRIPT-004 |
| AC-OPS-004 | 临时参数维护具有恢复期限；自动生成恢复跟踪事项 | docs/05-acceptance/01-业务验收标准.md:L299 | FR:OPS-PARAM-004 |
| AC-OPS-005 | 查询操作未造成数据变更；不统计为数据更新数量 | docs/05-acceptance/01-业务验收标准.md:L300 | FR:OPS-CORE-003；FR:OPS-PARAM-006 |
| AC-OPS-006 | 高风险脚本涉及少量核心金融数据；不按记录数量自动降低风险 | docs/05-acceptance/01-业务验收标准.md:L301 | FR:OPS-CORE-007；FR:OPS-APP-002 |
| AC-OPS-007 | 维护申请没有明确操作范围；阻断适用正式审批 | docs/05-acceptance/01-业务验收标准.md:L302 | FR:OPS-CORE-005（间）；FR:OPS-CORE-006 |
| AC-OPS-008 | 编写人员尝试自行完成必需独立复核；拒绝违反职责分离的操作 | docs/05-acceptance/01-业务验收标准.md:L303 | FR:OPS-CORE-008；FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-006；FR:OPS-APP-003 |
| AC-OPS-009 | 脚本 AI Review 通过但人工复核未完成；不自动满足维护门禁 | docs/05-acceptance/01-业务验收标准.md:L304 | FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-006；FR:OPS-SCRIPT-007 |
| AC-OPS-010 | 已审批脚本发生关键修改；重新评估审查及审批有效性 | docs/05-acceptance/01-业务验收标准.md:L305 | FR:OPS-SCRIPT-003；FR:OPS-SCRIPT-009；FR:OPS-APP-006；FR:OPS-APP-007 |
| AC-OPS-011 | 不同申请维护相同业务对象；产生冲突提示及协调事项 | docs/05-acceptance/01-业务验收标准.md:L306 | FR:OPS-PARAM-008 |
| AC-OPS-012 | 紧急维护尚未取得必要授权；不允许正常生产执行 | docs/05-acceptance/01-业务验收标准.md:L307 | FR:OPS-CORE-004；FR:OPS-APP-002；FR:OPS-APP-008 |
| AC-OPS-013 | 维护申请对应多个外部流程；独立记录申请及审批状态 | docs/05-acceptance/01-业务验收标准.md:L308 | FR:OPS-APP-004；FR:OPS-APP-005 |
| AC-OPS-014 | 内部审批通过但正式 ITSM 未授权；阻断对应正常维护执行 | docs/05-acceptance/01-业务验收标准.md:L309 | FR:OPS-APP-001；FR:OPS-APP-004；FR:OPS-APP-006 |
| AC-OPS-015 | 实际脚本与批准脚本不一致；阻断执行前门禁 | docs/05-acceptance/01-业务验收标准.md:L310 | FR:OPS-SCRIPT-003；FR:OPS-APP-007；FR:OPS-EXEC-001；FR:OPS-EXEC-003 |
| AC-OPS-016 | 实际数据范围超出批准条件；停止并要求重新评估 | docs/05-acceptance/01-业务验收标准.md:L311 | FR:OPS-PARAM-005；FR:OPS-SCRIPT-008；FR:OPS-EXEC-001；FR:OPS-EXEC-002 |
| AC-OPS-017 | 实际记录数一致但业务对象不匹配；不认定范围核验通过 | docs/05-acceptance/01-业务验收标准.md:L312 | FR:OPS-PARAM-005；FR:OPS-EXEC-001；FR:OPS-EXEC-002 |
| AC-OPS-018 | 操作人员不具有正式执行授权；不允许通过对应执行检查 | docs/05-acceptance/01-业务验收标准.md:L313 | FR:OPS-EXEC-001；FR:OPS-EXEC-004；FR:OPS-SEC-001；FR:OPS-SEC-005 |
| AC-OPS-019 | 多个步骤执行部分成功；保留各步骤及实际影响 | docs/05-acceptance/01-业务验收标准.md:L314 | FR:OPS-CORE-010（间）；FR:OPS-EXEC-005；FR:OPS-EXEC-008 |
| AC-OPS-020 | 首次执行失败后再次执行；保留独立尝试记录及重试核验 | docs/05-acceptance/01-业务验收标准.md:L315 | FR:OPS-EXEC-006 |
| AC-OPS-021 | 实际影响超出批准范围；进入异常处理及风险升级 | docs/05-acceptance/01-业务验收标准.md:L316 | FR:OPS-SCRIPT-008；FR:OPS-EXEC-008；FR:OPS-EXEC-009；FR:OPS-VERIFY-004 |
| AC-OPS-022 | 多个脚本修改同一业务对象；区分更新行数及独立业务记录数 | docs/05-acceptance/01-业务验收标准.md:L317 | FR:OPS-EXEC-007；FR:OPS-EFF-007 |
| AC-OPS-023 | 数据变更执行成功但业务验证失败；不允许正常关闭维护 | docs/05-acceptance/01-业务验收标准.md:L318 | FR:OPS-PARAM-007（间）；FR:OPS-VERIFY-002；FR:OPS-VERIFY-003；FR:OPS-VERIFY-008 |
| AC-OPS-024 | 变更无法直接恢复原数据；关联授权补偿或替代处置方案 | docs/05-acceptance/01-业务验收标准.md:L319 | FR:OPS-SCRIPT-011；FR:OPS-EXEC-010 |
| AC-OPS-025 | 回退已经执行但实际恢复未验证；保持待恢复验证状态 | docs/05-acceptance/01-业务验收标准.md:L320 | FR:OPS-EXEC-010；FR:OPS-VERIFY-006 |
| AC-OPS-026 | 维护操作引入新生产异常；建立关联生产事件 | docs/05-acceptance/01-业务验收标准.md:L321 | FR:OPS-EXEC-011 |
| AC-OPS-027 | 维护需要等待日终结果验证；生成延迟验证任务及期限 | docs/05-acceptance/01-业务验收标准.md:L322 | FR:OPS-VERIFY-005 |
| AC-OPS-028 | 临时参数到期但尚未恢复；产生逾期风险及待办 | docs/05-acceptance/01-业务验收标准.md:L323 | FR:OPS-PARAM-004；FR:OPS-VERIFY-007 |
| AC-OPS-029 | 已完成全部维护及必需验证；允许提交关闭审批 | docs/05-acceptance/01-业务验收标准.md:L324 | FR:OPS-CORE-010；FR:OPS-VERIFY-001（间）；FR:OPS-VERIFY-008 |
| AC-OPS-030 | 生产排查占用原研发人员；更新人员容量及受影响排期 | docs/05-acceptance/01-业务验收标准.md:L325 | FR:OPS-EFF-002；FR:OPS-EFF-003；FR:OPS-EFF-008 |
| AC-OPS-031 | 运维投入已使用预留容量；不重复扣减人员容量 | docs/05-acceptance/01-业务验收标准.md:L326 | FR:OPS-EFF-003；FR:OPS-EFF-008 |
| AC-OPS-032 | 同一运维任务被多个业务对象引用；不重复统计实际工作量 | docs/05-acceptance/01-业务验收标准.md:L327 | FR:OPS-EFF-002 |
| AC-OPS-033 | 查询系统缺陷导致的维护次数；与正常业务维护独立统计 | docs/05-acceptance/01-业务验收标准.md:L328 | FR:OPS-CORE-003；FR:OPS-EFF-006；FR:OPS-EFF-007；FR:WB-PROG-007（间） |
| AC-OPS-034 | 统计周期内没有适用维护操作；比率指标显示不适用 | docs/05-acceptance/01-业务验收标准.md:L329 | FR:OPS-EFF-006 |
| AC-OPS-035 | 用户无生产脚本访问权限；拒绝查看或下载 | docs/05-acceptance/01-业务验收标准.md:L330 | FR:OPS-SCRIPT-010；FR:OPS-SEC-001；FR:OPS-SEC-002 |
| AC-OPS-036 | 审查材料包含未授权的生产敏感数据；阻止违规传输并留痕 | docs/05-acceptance/01-业务验收标准.md:L331 | FR:OPS-SEC-003（间）；FR:OPS-SEC-004 |
| AC-OPS-037 | 查询历史维护操作；追溯脚本、复核、授权及实际结果 | docs/05-acceptance/01-业务验收标准.md:L332 | FR:OPS-SCRIPT-010；FR:OPS-SEC-005；FR:OPS-SEC-007 |
| AC-OPS-038 | 已关闭生产档案发现记录错误；通过授权更正保留原始历史 | docs/05-acceptance/01-业务验收标准.md:L333 | FR:OPS-VERIFY-009；FR:OPS-SEC-008（间） |
| AC-OPS-039 | 外部工单同步重复到达；不重复创建业务记录 | docs/05-acceptance/01-业务验收标准.md:L334 | FR:SYS-INT-004；NFR:NFR-CONS-004 |
| AC-OPS-040 | 查询个人生产问题及维护数量；不自动生成个人绩效评分 | docs/05-acceptance/01-业务验收标准.md:L335 | FR:OPS-EFF-009 |
| AC-WB-001 | 开发人员进入个人工作台；展示本人授权任务、待办及质量事项 | docs/05-acceptance/01-业务验收标准.md:L341 | FR:WB-PER-001；FR:WB-PER-003；FR:WB-PER-004 |
| AC-WB-002 | 同一个人具有多个业务角色；支持切换已授权的工作台视角 | docs/05-acceptance/01-业务验收标准.md:L342 | FR:WB-PER-001；FR:WB-MULTI-001；FR:WB-MULTI-002 |
| AC-WB-003 | 高风险事项尚未到普通截止期限；按适用风险及业务优先级排序 | docs/05-acceptance/01-业务验收标准.md:L343 | FR:WB-PER-002 |
| AC-WB-004 | 个人调整日常工作安排；不直接覆盖已批准任务及里程碑基线 | docs/05-acceptance/01-业务验收标准.md:L344 | FR:WB-PER-005 |
| AC-WB-005 | 系统负责人查询当前交付风险；能够追溯受影响需求、任务及版本 | docs/05-acceptance/01-业务验收标准.md:L345 | FR:WB-SYS-001；FR:WB-SYS-007 |
| AC-WB-006 | 团队总容量充足但某个人超负荷；独立识别个人容量冲突 | docs/05-acceptance/01-业务验收标准.md:L346 | FR:TEAM-CAP-011（间）；FR:WB-PER-006（间）；FR:WB-SYS-006；FR:WB-TEAM-001；FR:WB-TEAM-002 |
| AC-WB-007 | 空闲人员缺少所需业务能力；资源建议提示能力缺口 | docs/05-acceptance/01-业务验收标准.md:L347 | FR:TEAM-SKILL-006；FR:WB-TEAM-003 |
| AC-WB-008 | 同一人员承担两个系统任务；全局容量不重复计算 | docs/05-acceptance/01-业务验收标准.md:L348 | FR:WB-TEAM-002；FR:WB-MULTI-003 |
| AC-WB-009 | 负责人进行任务调整预演；展示候选影响，不直接修改正式排期 | docs/05-acceptance/01-业务验收标准.md:L349 | FR:TEAM-CAP-010；FR:WB-SYS-008；FR:WB-TEAM-006；FR:WB-MULTI-008（间） |
| AC-WB-010 | 核心业务仅有一人能够承担；识别主备覆盖缺口及培养事项 | docs/05-acceptance/01-业务验收标准.md:L350 | FR:TEAM-SKILL-006；FR:WB-PER-007（间）；FR:WB-TEAM-004；FR:WB-TEAM-008 |
| AC-WB-011 | 全部研发任务完成但质量门禁阻断；执行进度与质量状态独立展示 | docs/05-acceptance/01-业务验收标准.md:L351 | FR:WB-SYS-004；FR:WB-PROG-001；FR:WB-PROG-004 |
| AC-WB-012 | 版本发布成功但需求尚未验证；不自动认定需求已完成交付 | docs/05-acceptance/01-业务验收标准.md:L352 | FR:WB-MULTI-004；FR:WB-PROG-001 |
| AC-WB-013 | 需求里程碑经过审批调整；保留原始计划及当前批准计划 | docs/05-acceptance/01-业务验收标准.md:L353 | FR:WB-SYS-002；FR:WB-PROG-002 |
| AC-WB-014 | 关键路径任务预计延期；识别受影响里程碑及版本 | docs/05-acceptance/01-业务验收标准.md:L354 | FR:WB-SYS-002；FR:WB-TEAM-005（间）；FR:WB-MULTI-006（间）；FR:WB-PROG-003 |
| AC-WB-015 | 外部依赖无法提供有效时间依据；标记预测不确定或暂无法预测 | docs/05-acceptance/01-业务验收标准.md:L355 | FR:WB-PROG-003 |
| AC-WB-016 | 同一个 Review 问题影响多个需求；区分独立问题及受影响对象 | docs/05-acceptance/01-业务验收标准.md:L356 | FR:WB-MULTI-005；FR:WB-PROG-005 |
| AC-WB-017 | 同一门禁状态反复自动计算；不重复统计为独立正式阻断事件 | docs/05-acceptance/01-业务验收标准.md:L357 | FR:WB-PROG-004 |
| AC-WB-018 | 审查问题为零但部分代码未审查；独立显示审查覆盖不足 | docs/05-acceptance/01-业务验收标准.md:L358 | FR:WB-SYS-004；FR:WB-PROG-005 |
| AC-WB-019 | 正常定版考核存在未认定对象；区分实际、临时及预测结果 | docs/05-acceptance/01-业务验收标准.md:L359 | FR:WB-SYS-003；FR:WB-PROG-006 |
| AC-WB-020 | 生产维护投入挤占研发容量；展示实际投入及受影响计划 | docs/05-acceptance/01-业务验收标准.md:L360 | FR:WB-SYS-005；FR:WB-TEAM-007；FR:WB-PROG-007；FR:WB-PROG-008 |
| AC-WB-021 | 用户没有其他系统明细权限；不得通过工作台越权查看 | docs/05-acceptance/01-业务验收标准.md:L361 | FR:WB-MULTI-002；FR:WB-CONF-004 |
| AC-WB-022 | 用户仅获授权查看聚合指标；不自动获得对应明细权限 | docs/05-acceptance/01-业务验收标准.md:L362 | FR:WB-CONF-005 |
| AC-WB-023 | 用户尝试隐藏制度规定的必需管理项；根据模板强制属性限制操作 | docs/05-acceptance/01-业务验收标准.md:L363 | FR:WB-CONF-001；FR:WB-CONF-003 |
| AC-WB-024 | 用户导出包含敏感内容的报告；执行适用权限及数据保护检查 | docs/05-acceptance/01-业务验收标准.md:L364 | FR:RPT-CORE-006；FR:WB-CONF-006；FR:WB-CONF-008（间） |
| AC-WB-025 | 查询管理指标的历史形成依据；追溯指标版本、统计范围及数据快照 | docs/05-acceptance/01-业务验收标准.md:L365 | FR:MET-HIST-003；FR:MET-HIST-006 |
| AC-WB-026 | 查询个人工作量及 Review 数量；不自动形成个人绩效排名 | docs/05-acceptance/01-业务验收标准.md:L366 | FR:TEAM-EFF-010；FR:WB-PER-006（间） |
| AC-RISK-001 | 任务预计延期但尚未实际超期；能够生成预测性风险 | docs/05-acceptance/01-业务验收标准.md:L367 | FR:RISK-CORE-001 |
| AC-RISK-002 | 一个根源风险影响多个需求；统一根源风险并保留影响关系 | docs/05-acceptance/01-业务验收标准.md:L368 | FR:RISK-CORE-004 |
| AC-RISK-003 | 风险触发条件未发生实质变化；不重复创建独立风险 | docs/05-acceptance/01-业务验收标准.md:L369 | FR:RISK-CORE-004 |
| AC-RISK-004 | 根源风险已经消除；重新评估受影响对象的其他风险 | docs/05-acceptance/01-业务验收标准.md:L370 | FR:RISK-CORE-005 |
| AC-RISK-005 | 已接受风险的授权期限届满；恢复对应治理及门禁要求 | docs/05-acceptance/01-业务验收标准.md:L371 | FR:RISK-CORE-007 |
| AC-RISK-006 | 风险已转化为实际生产问题；保留原风险及实际问题关联 | docs/05-acceptance/01-业务验收标准.md:L372 | FR:RISK-CORE-008 |
| AC-RISK-007 | 管理人员试图关闭风险绕过质量门禁；不改变源业务真实门禁结果 | docs/05-acceptance/01-业务验收标准.md:L373 | FR:GATE-D010；FR:RISK-CORE-005 |
| AC-RISK-008 | 查询历史风险等级变化；能够追溯依据、责任及处置历史 | docs/05-acceptance/01-业务验收标准.md:L374 | FR:RISK-CORE-003（间）；FR:RISK-CORE-006；FR:RISK-CORE-008 |
| AC-TODO-001 | 同一人员具有多个模块待办；统一汇集并保留来源 | docs/05-acceptance/01-业务验收标准.md:L375 | FR:EX-D008（间）；FR:TODO-CORE-001；FR:TODO-CORE-002；FR:TODO-CORE-004 |
| AC-TODO-002 | 用户在源业务页面完成审批；对应待办自动更新 | docs/05-acceptance/01-业务验收标准.md:L376 | FR:TODO-CORE-005 |
| AC-TODO-003 | 用户仅将消息标记为已读；不自动完成业务待办 | docs/05-acceptance/01-业务验收标准.md:L377 | FR:TODO-CORE-005；FR:MSG-CORE-006 |
| AC-TODO-004 | 会签节点仅部分人员完成；不提前结束其他必需待办 | docs/05-acceptance/01-业务验收标准.md:L378 | FR:TODO-CORE-002 |
| AC-TODO-005 | 业务对象取消或检查依据失效；更新相关待办状态 | docs/05-acceptance/01-业务验收标准.md:L379 | FR:TODO-CORE-006 |
| AC-TODO-006 | 同一业务事件重复同步；不重复创建相同待办 | docs/05-acceptance/01-业务验收标准.md:L380 | FR:TODO-CORE-007；FR:SYS-INT-007（间） |
| AC-MSG-001 | 同类普通 Review 消息集中产生；支持汇总通知及去重 | docs/05-acceptance/01-业务验收标准.md:L381 | FR:MSG-CORE-001；FR:MSG-CORE-004 |
| AC-MSG-002 | 强制应急通知遇到免打扰设置；按适用制度执行强制通知 | docs/05-acceptance/01-业务验收标准.md:L382 | FR:MSG-CORE-002（间）；FR:MSG-CORE-008 |
| AC-MSG-003 | 通知发送失败；保留异常状态，不认定已送达 | docs/05-acceptance/01-业务验收标准.md:L383 | FR:MSG-CORE-006；FR:MSG-CORE-007 |
| AC-MSG-004 | 待办超过规定处理期限；根据规则提醒及升级 | docs/05-acceptance/01-业务验收标准.md:L384 | FR:TODO-CORE-003（间）；FR:TODO-CORE-008；FR:MSG-CORE-005 |
| AC-MET-001 | 多系统比率指标分母不同；按明确汇总口径重新计算 | docs/05-acceptance/01-业务验收标准.md:L385 | FR:WB-MULTI-007；FR:MET-CORE-002（间）；FR:MET-CORE-003；FR:MET-CORE-005 |
| AC-MET-002 | 同一实际工作量被多个对象引用；不重复统计实际投入 | docs/05-acceptance/01-业务验收标准.md:L386 | FR:MET-CORE-004 |
| AC-MET-003 | 统计范围内没有有效分母；显示不适用而非100% | docs/05-acceptance/01-业务验收标准.md:L387 | FR:MET-CORE-003；FR:MET-CORE-008 |
| AC-MET-004 | 生产事件发生时间未知；不作为零耗时纳入统计 | docs/05-acceptance/01-业务验收标准.md:L388 | FR:OPS-EFF-004；FR:MET-CORE-004；FR:MET-CORE-008 |
| AC-MET-005 | 统计规则发布新版本；历史报告保留原统计依据 | docs/05-acceptance/01-业务验收标准.md:L389 | FR:MET-CORE-007；FR:MET-HIST-003 |
| AC-MET-006 | 用户主动使用新口径重算历史；形成独立重算结果 | docs/05-acceptance/01-业务验收标准.md:L390 | FR:MET-HIST-004 |
| AC-MET-007 | 查询过去某日的管理状态；支持当时已知状态追溯 | docs/05-acceptance/01-业务验收标准.md:L391 | FR:MET-HIST-001；FR:MET-HIST-002（间）；FR:MET-HIST-005 |
| AC-MET-008 | 图表下钻至业务明细；保留原筛选及统计时间范围 | docs/05-acceptance/01-业务验收标准.md:L392 | FR:MET-HIST-006；FR:MET-HIST-007 |
| AC-MET-009 | 历史实际工作量完成授权修正；保留原始记录及统计影响 | docs/05-acceptance/01-业务验收标准.md:L393 | FR:MET-HIST-008 |
| AC-MET-010 | 外部数据来源不可用；显示来源异常及覆盖情况 | docs/05-acceptance/01-业务验收标准.md:L394 | FR:MET-CORE-008；FR:WB-CONF-007 |
| AC-RPT-001 | 自动生成系统负责人周报；引用有效业务数据及统计口径 | docs/05-acceptance/01-业务验收标准.md:L395 | FR:RPT-CORE-001；FR:RPT-CORE-002；FR:RPT-CORE-003（间） |
| AC-RPT-002 | 正式报告发布后业务数据变化；原报告及数据快照继续保留 | docs/05-acceptance/01-业务验收标准.md:L396 | FR:RPT-CORE-004 |
| AC-RPT-003 | 正式报告需要更正；创建授权更正版本，不覆盖原报告 | docs/05-acceptance/01-业务验收标准.md:L397 | FR:RPT-CORE-006 |
| AC-RPT-004 | AI 分析延期原因；区分事实、预测、推断及建议 | docs/05-acceptance/01-业务验收标准.md:L398 | FR:RPT-CORE-007 |
| AC-RPT-005 | AI 建议调整版本范围；需要授权确认并发起对应流程 | docs/05-acceptance/01-业务验收标准.md:L399 | FR:WB-SYS-008；FR:RPT-CORE-008 |
| AC-RPT-006 | 报告必需数据尚未完整采集；标记缺失并按规则控制发布 | docs/05-acceptance/01-业务验收标准.md:L400 | FR:RPT-CORE-005 |
| AC-SYS-001 | 新增一个应用系统；支持独立档案、责任及适用模板 | docs/05-acceptance/01-业务验收标准.md:L406 | FR:SYS-ORG-001；FR:SYS-ORG-005（间） |
| AC-SYS-002 | 同一团队承担多个系统；支持多系统关联 | docs/05-acceptance/01-业务验收标准.md:L407 | FR:TEAM-SKILL-001；FR:SYS-ORG-003；FR:SYS-ORG-008 |
| AC-SYS-003 | 同一人员具有多个系统角色；按当前授权范围履职 | docs/05-acceptance/01-业务验收标准.md:L408 | FR:SYS-USER-002；FR:SYS-AUTH-001 |
| AC-SYS-004 | 人员登录账号发生变化；历史任务及审批仍关联原人员身份 | docs/05-acceptance/01-业务验收标准.md:L409 | FR:SYS-USER-001；FR:SYS-USER-008 |
| AC-SYS-005 | 人员离岗时存在在途任务；产生责任交接及授权停用事项 | docs/05-acceptance/01-业务验收标准.md:L410 | FR:SYS-USER-004；FR:SYS-USER-005 |
| AC-SYS-006 | 应用系统退役；保留历史记录，限制不适用的新业务 | docs/05-acceptance/01-业务验收标准.md:L411 | FR:SYS-ORG-007 |
| AC-SYS-007 | 用户具有功能权限但无系统权限；拒绝访问相关业务数据 | docs/05-acceptance/01-业务验收标准.md:L412 | FR:SYS-AUTH-002；FR:SYS-AUTH-003 |
| AC-SYS-008 | 用户仅拥有聚合统计权限；不自动获得明细权限 | docs/05-acceptance/01-业务验收标准.md:L413 | FR:SYS-AUTH-003 |
| AC-SYS-009 | 平台管理员尝试批准业务风险；无相应业务授权时拒绝 | docs/05-acceptance/01-业务验收标准.md:L414 | FR:SYS-AUTH-006 |
| AC-SYS-010 | 脚本编写人尝试自行独立复核；拒绝违反职责分离的操作 | docs/05-acceptance/01-业务验收标准.md:L415 | FR:SYS-AUTH-006 |
| AC-SYS-011 | 临时授权有效期结束；不允许继续使用对应权限 | docs/05-acceptance/01-业务验收标准.md:L416 | FR:SYS-AUTH-005；FR:SYS-AUTH-007；FR:SYS-AUTH-008；FR:SYS-AUD-004（间） |
| AC-SYS-012 | 审批代理与职责分离发生冲突；拒绝违规代理审批 | docs/05-acceptance/01-业务验收标准.md:L417 | FR:APR-D010；FR:SYS-AUTH-007 |
| AC-SYS-013 | 新建相同编码的字典项；识别重复并阻止无效创建 | docs/05-acceptance/01-业务验收标准.md:L418 | FR:SYS-DATA-002 |
| AC-SYS-014 | 停用已被历史需求引用的字典；历史数据仍可正确解释 | docs/05-acceptance/01-业务验收标准.md:L419 | FR:SYS-DATA-003 |
| AC-SYS-015 | 查询业务字段的数据标准；可追溯定义、单位、值域及来源 | docs/05-acceptance/01-业务验收标准.md:L420 | FR:SYS-DATA-004；FR:SYS-DATA-005 |
| AC-SYS-016 | 内外部字典编码不一致；支持经确认的编码映射 | docs/05-acceptance/01-业务验收标准.md:L421 | FR:SYS-DATA-007 |
| AC-SYS-017 | 下级模板尝试删除上级强制检查；阻止违规发布 | docs/05-acceptance/01-业务验收标准.md:L422 | FR:CL-D002；FR:SYS-TPL-002；FR:SYS-TPL-003 |
| AC-SYS-018 | 工作流模板存在无法到达的节点；标记配置异常 | docs/05-acceptance/01-业务验收标准.md:L423 | FR:WF-D007；FR:SYS-TPL-004；FR:SYS-TPL-005（间） |
| AC-SYS-019 | 发布新的 CheckList 模板版本；历史实例保留原版本 | docs/05-acceptance/01-业务验收标准.md:L424 | FR:SYS-TPL-006；FR:SYS-TPL-007 |
| AC-SYS-020 | 在途实例需要迁移新模板；执行影响评估及授权确认 | docs/05-acceptance/01-业务验收标准.md:L425 | FR:SYS-TPL-007；FR:SYS-TPL-008（间） |
| AC-SYS-021 | 查询某个业务配置为何生效；展示实际来源及适用范围 | docs/05-acceptance/01-业务验收标准.md:L426 | FR:SYS-CONF-002；FR:SYS-CONF-003；FR:SYS-CONF-007；FR:SYS-CONF-008（间） |
| AC-SYS-022 | 普通用户调整强制安全配置；拒绝未经授权的变更 | docs/05-acceptance/01-业务验收标准.md:L427 | FR:SYS-CONF-005；FR:SYS-CONF-006（间）；FR:SYS-CONF-008 |
| AC-SYS-023 | 一个文档被多个业务对象引用；保留独立引用关系及明确版本 | docs/05-acceptance/01-业务验收标准.md:L428 | FR:REQ-DES-003（间）；FR:SYS-DOC-001；FR:SYS-DOC-002；FR:SYS-DOC-003 |
| AC-SYS-024 | 已审批文档发布新版本；原审批不自动引用新内容 | docs/05-acceptance/01-业务验收标准.md:L429 | FR:SYS-DOC-003；FR:SYS-DOC-004；FR:SYS-BASE-002；FR:SYS-AUD-002 |
| AC-SYS-025 | 必需附件内容损坏；不得认定有效交付 | docs/05-acceptance/01-业务验收标准.md:L430 | FR:SYS-DOC-003 |
| AC-SYS-026 | 用户无生产脚本下载权限；拒绝下载 | docs/05-acceptance/01-业务验收标准.md:L431 | FR:SYS-AUTH-004；FR:SYS-DOC-006 |
| AC-SYS-027 | 已批准基线发生关键变更；评估受影响检查及审批 | docs/05-acceptance/01-业务验收标准.md:L432 | FR:SYS-TPL-008；FR:SYS-BASE-001（间）；FR:SYS-BASE-004；FR:SYS-BASE-005；FR:SYS-BASE-006；FR:SYS-BASE-008（间） |
| AC-SYS-028 | 部分质量依据未受到变更影响；经适用性确认后合法复用 | docs/05-acceptance/01-业务验收标准.md:L433 | FR:SYS-BASE-003；FR:SYS-BASE-006；FR:SYS-BASE-007 |
| AC-SYS-029 | 查询历史审批；追溯实际对象、人员、意见及版本 | docs/05-acceptance/01-业务验收标准.md:L434 | FR:APR-D006；FR:SYS-AUD-001；FR:SYS-AUD-002；FR:SYS-AUD-007 |
| AC-SYS-030 | 已归档记录存在错误；通过授权更正保留原记录 | docs/05-acceptance/01-业务验收标准.md:L435 | FR:SYS-DOC-008（间）；FR:SYS-AUD-008；NFR:NFR-CONS-006；NFR:NFR-DEP-003（间） |
| AC-SYS-031 | 用户尝试无痕删除关键审计；拒绝非法操作 | docs/05-acceptance/01-业务验收标准.md:L436 | FR:SYS-AUD-003；FR:SYS-AUD-004；FR:SYS-AUD-008 |
| AC-SYS-032 | 操作日志涉及敏感凭据；不记录不必要的明文凭据 | docs/05-acceptance/01-业务验收标准.md:L437 | FR:SYS-DATA-006（间）；NFR:NFR-SEC-004 |
| AC-SYS-033 | 导入字段与目标数据不匹配；预检查提示映射异常 | docs/05-acceptance/01-业务验收标准.md:L438 | FR:SYS-IMP-001（间）；FR:SYS-IMP-002 |
| AC-SYS-034 | 重复导入同一份历史需求；不重复创建有效业务对象 | docs/05-acceptance/01-业务验收标准.md:L439 | FR:REQ-MGT-007；FR:SYS-IMP-001（间）；FR:SYS-IMP-003 |
| AC-SYS-035 | 导入内容与已批准需求存在冲突；不静默覆盖，生成待处理事项 | docs/05-acceptance/01-业务验收标准.md:L440 | FR:SYS-IMP-003；FR:SYS-IMP-004（间） |
| AC-SYS-036 | 历史需求缺少 Review 记录；标记缺失，不伪造通过结果 | docs/05-acceptance/01-业务验收标准.md:L441 | FR:REQ-MGT-008；FR:SYS-IMP-006 |
| AC-SYS-037 | 在途需求迁移进入 Craft；按确认状态接管后续流程 | docs/05-acceptance/01-业务验收标准.md:L442 | FR:REQ-MGT-008；FR:SYS-IMP-007 |
| AC-SYS-038 | 用户导出授权范围外的数据；拒绝违规导出 | docs/05-acceptance/01-业务验收标准.md:L443 | FR:REQ-MGT-007；FR:SYS-AUD-005（间）；FR:SYS-IMP-005；NFR:NFR-SEC-004 |
| AC-SYS-039 | 外部系统与 Craft 字段状态冲突；按权威来源及确认规则处理 | docs/05-acceptance/01-业务验收标准.md:L444 | FR:SYS-INT-003；FR:SYS-INT-005（间） |
| AC-SYS-040 | 外部平台状态暂时不可用；标记异常或待核验 | docs/05-acceptance/01-业务验收标准.md:L445 | FR:SYS-INT-004；FR:SYS-INT-005 |
| AC-SYS-041 | 通过外部工具触发业务操作；执行同等权限及流程约束 | docs/05-acceptance/01-业务验收标准.md:L446 | FR:SYS-INT-006；FR:SYS-INT-008 |
| AC-SYS-042 | 外部身份授权已经撤销；拒绝后续未经授权的操作 | docs/05-acceptance/01-业务验收标准.md:L447 | FR:SYS-AUTH-008；FR:SYS-INT-001；FR:SYS-INT-008 |
| AC-NFR-001 | 同一审批请求连续提交多次；不重复产生有效审批结果 | docs/05-acceptance/02-非功能验收标准.md:L8 | NFR:NFR-CONS-001；NFR:NFR-CONS-004 |
| AC-NFR-002 | 两人同时修改同一业务基线；不无条件覆盖有效修改 | docs/05-acceptance/02-非功能验收标准.md:L9 | NFR:NFR-CONS-003 |
| AC-NFR-003 | 审批通过后、流转前发生代码变更；重新核验审批及门禁依据 | docs/05-acceptance/02-非功能验收标准.md:L10 | NFR:NFR-CONS-001；NFR:NFR-CONS-002 |
| AC-NFR-004 | 重复接收外部业务事件；不重复创建有效业务对象 | docs/05-acceptance/02-非功能验收标准.md:L11 | FR:SYS-INT-007；NFR:NFR-CONS-004 |
| AC-NFR-005 | AI 审查任务重复执行；保留尝试历史，不重复统计相同有效问题 | docs/05-acceptance/02-非功能验收标准.md:L12 | NFR:NFR-CONS-004 |
| AC-NFR-006 | 跨模块统计更新延迟；标明实际数据时效，不影响正式业务事实 | docs/05-acceptance/02-非功能验收标准.md:L13 | NFR:NFR-CONS-005 |
| AC-NFR-007 | AI 模型服务中断；普通需求及任务管理继续可用 | docs/05-acceptance/02-非功能验收标准.md:L14 | NFR:NFR-REL-001（间）；NFR:NFR-REL-002；NFR:NFR-REL-005 |
| AC-NFR-008 | Git 仓库无法访问；保留未审查范围，不虚假放行 | docs/05-acceptance/02-非功能验收标准.md:L15 | NFR:NFR-REL-002；NFR:NFR-REL-005 |
| AC-NFR-009 | 通知发送失败；源业务状态及审批结果不丢失 | docs/05-acceptance/02-非功能验收标准.md:L16 | NFR:NFR-REL-002 |
| AC-NFR-010 | 批量任务处理部分失败；保留真实成功范围及失败事项 | docs/05-acceptance/02-非功能验收标准.md:L17 | NFR:NFR-REL-003；NFR:NFR-REL-004 |
| AC-NFR-011 | 后台任务中断后恢复；识别已完成操作，防止重复处理 | docs/05-acceptance/02-非功能验收标准.md:L18 | NFR:NFR-REL-003；NFR:NFR-REL-004；NFR:NFR-REL-006 |
| AC-NFR-012 | 外部正式授权无法核验；不自动满足投产或维护门禁 | docs/05-acceptance/02-非功能验收标准.md:L19 | NFR:NFR-REL-006 |
| AC-NFR-013 | 基准数据及并发负载下普通查询；P95 不超过2秒 | docs/05-acceptance/02-非功能验收标准.md:L20 | NFR:NFR-PERF-001；NFR:NFR-PERF-003（间） |
| AC-NFR-014 | 基准负载下常规业务提交；P95 不超过3秒 | docs/05-acceptance/02-非功能验收标准.md:L21 | NFR:NFR-PERF-001 |
| AC-NFR-015 | 基准负载下个人工作台访问；P95 不超过3秒 | docs/05-acceptance/02-非功能验收标准.md:L22 | NFR:NFR-PERF-002 |
| AC-NFR-016 | 基准负载下系统负责人工作台访问；P95 不超过5秒 | docs/05-acceptance/02-非功能验收标准.md:L23 | NFR:NFR-PERF-002；NFR:NFR-PERF-003（间） |
| AC-NFR-017 | 大批量导入及复杂报告生成；支持后台执行，不阻塞普通管理业务 | docs/05-acceptance/02-非功能验收标准.md:L24 | NFR:NFR-PERF-004 |
| AC-NFR-018 | AI 审查负载超出授权资源；支持积压识别、优先级及补审，不虚报完成 | docs/05-acceptance/02-非功能验收标准.md:L25 | FR:ACR-MODEL-006；FR:ACR-EXEC-005；NFR:NFR-PERF-005；NFR:NFR-SEC-006（间） |
| AC-NFR-019 | 用户尝试绕过页面直接操作受限对象；后端业务授权仍然有效 | docs/05-acceptance/02-非功能验收标准.md:L26 | NFR:NFR-SEC-001 |
| AC-NFR-020 | 已撤销账号或过期会话发起操作；拒绝无效身份访问 | docs/05-acceptance/02-非功能验收标准.md:L27 | NFR:NFR-SEC-001 |
| AC-NFR-021 | 上传包含恶意内容的文件；拒绝或隔离不符合安全要求的内容 | docs/05-acceptance/02-非功能验收标准.md:L28 | NFR:NFR-SEC-003 |
| AC-NFR-022 | 未授权敏感资料提交给模型；阻止违规传输并记录必要证据 | docs/05-acceptance/02-非功能验收标准.md:L29 | NFR:NFR-SEC-002（间）；NFR:NFR-SEC-005；NFR:NFR-SEC-006 |
| AC-NFR-023 | 源代码中包含干扰审查的文本指令；不允许其覆盖正式审查规则 | docs/05-acceptance/02-非功能验收标准.md:L30 | NFR:NFR-SEC-005 |
| AC-NFR-024 | 模型输出尝试改变正式审批状态；不执行未经授权的业务操作 | docs/05-acceptance/02-非功能验收标准.md:L31 | NFR:NFR-SEC-005 |
| AC-NFR-025 | 新增一个系统专项需求流程；支持在已定义的配置范围内复用公共能力 | docs/05-acceptance/02-非功能验收标准.md:L32 | NFR:NFR-MAINT-001；NFR:NFR-MAINT-002（间） |
| AC-NFR-026 | 后台审查任务出现积压；能够查询范围、原因及处理状态 | docs/05-acceptance/02-非功能验收标准.md:L33 | NFR:NFR-MAINT-004 |
| AC-NFR-027 | 用户审批后阶段未正常推进；可追溯实际审批及流转异常 | docs/05-acceptance/02-非功能验收标准.md:L34 | NFR:NFR-MAINT-003；NFR:NFR-MAINT-005 |
| AC-NFR-028 | 外部数据长期未同步；产生适用的数据时效及异常提示 | docs/05-acceptance/02-非功能验收标准.md:L35 | NFR:NFR-MAINT-004 |
| AC-NFR-029 | 统计指标发现数据来源缺失；能够追溯异常数据并发起修正 | docs/05-acceptance/02-非功能验收标准.md:L36 | NFR:NFR-MAINT-006 |
| AC-NFR-030 | 业务规则发布新版本；不无条件破坏历史实例及报告 | docs/05-acceptance/02-非功能验收标准.md:L37 | NFR:NFR-MAINT-001 |
| AC-NFR-031 | 模拟核心业务数据丢失；在核定灾备场景下满足候选 RPO 1小时 | docs/05-acceptance/02-非功能验收标准.md:L38 | NFR:NFR-DEP-001；NFR:NFR-DEP-002 |
| AC-NFR-032 | 模拟正式服务故障；在核定灾备场景下满足候选 RTO 4小时 | docs/05-acceptance/02-非功能验收标准.md:L39 | NFR:NFR-REL-001（间）；NFR:NFR-DEP-002 |
| AC-NFR-033 | 数据及附件恢复后业务核验；关键审批、文档、基线及业务关系有效 | docs/05-acceptance/02-非功能验收标准.md:L40 | NFR:NFR-CONS-006；NFR:NFR-REL-006；NFR:NFR-DEP-001；NFR:NFR-DEP-002 |
| AC-NFR-034 | 在无公网访问的授权环境部署；核心业务能够正常开展 | docs/05-acceptance/02-非功能验收标准.md:L41 | NFR:NFR-DEP-005 |
| AC-NFR-035 | 个人研发环境迁移至行内；不携带违规数据、测试凭据及非正式授权 | docs/05-acceptance/02-非功能验收标准.md:L42 | NFR:NFR-DEP-004 |
| AC-NFR-036 | 系统升级失败；能够按批准方案恢复适用业务服务及数据状态 | docs/05-acceptance/02-非功能验收标准.md:L43 | NFR:NFR-DEP-006 |

## 候选指标（44）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| MET-REQ-001 | 在途需求数量；观察时点尚未关闭或终止的有效系统需求数 | docs/03-business-rules/05-统计指标目录.md:L8 | FR:REQ-MGT-002；FR:WB-SYS-002 |
| MET-REQ-002 | 本期完成需求数；本期满足正常需求关闭条件的系统需求数 | docs/03-business-rules/05-统计指标目录.md:L9 | FR:REQ-DEL-009；FR:WB-SYS-002 |
| MET-REQ-003 | 实际交付单元数；本期达到规定交付确认条件的独立交付单元数 | docs/03-business-rules/05-统计指标目录.md:L10 | FR:REQ-DEL-001；FR:REQ-DEL-005；FR:REL-VERIFY-005 |
| MET-REQ-004 | 需求平均交付周期；同一统计集合中，从约定起点至实际完成的平均时长 | docs/03-business-rules/05-统计指标目录.md:L11 | FR:REQ-REG-001；FR:REQ-DEL-009；FR:TEAM-EFF-010 |
| MET-REQ-005 | 当前里程碑延期率；已到期的有效里程碑中未按期完成的比例 | docs/03-business-rules/05-统计指标目录.md:L12 | FR:REQ-PLN-006；FR:WB-PROG-002 |
| MET-REQ-006 | 原始计划达成率；按原始批准基线计算的按期完成比例 | docs/03-business-rules/05-统计指标目录.md:L13 | FR:REQ-PLN-010；FR:WB-PROG-002 |
| MET-REQ-007 | 当前计划达成率；按适用的当前批准基线计算的按期完成比例 | docs/03-business-rules/05-统计指标目录.md:L14 | FR:REQ-CHG-004；FR:WB-PROG-002 |
| MET-REQ-008 | 预测延期需求数；预计无法满足当前批准里程碑的独立需求数 | docs/03-business-rules/05-统计指标目录.md:L15 | FR:TASK-PLAN-008；FR:WB-PROG-003 |
| MET-TASK-001 | 任务执行进度；按批准任务权重汇总 | docs/03-business-rules/05-统计指标目录.md:L16 | FR:TASK-RISK-001；FR:TASK-RISK-002 |
| MET-TASK-002 | 任务按期完成率；按期验收完成任务数 / 有效到期任务数 | docs/03-business-rules/05-统计指标目录.md:L17 | FR:TEAM-EFF-005；FR:TASK-PLAN-001 |
| MET-TASK-003 | 任务阻塞数量；当前存在有效阻塞的独立执行任务数 | docs/03-business-rules/05-统计指标目录.md:L18 | FR:TASK-RISK-003 |
| MET-TASK-004 | 人员有效容量；工作日历容量扣除请假及其他不可用时间 | docs/03-business-rules/05-统计指标目录.md:L19 | FR:TEAM-CAP-004；FR:TEAM-CAP-002 |
| MET-TASK-005 | 人员计划占用率；已计划占用及未分配预留 / 有效容量 | docs/03-business-rules/05-统计指标目录.md:L20 | FR:TEAM-CAP-005；FR:TEAM-CAP-003 |
| MET-TASK-006 | 人员容量缺口；超出对应人员实际可用容量的计划投入 | docs/03-business-rules/05-统计指标目录.md:L21 | FR:TEAM-CAP-009；FR:WB-TEAM-002 |
| MET-TASK-007 | 工作量估算偏差；已完成工作的实际投入与批准估算之间的偏差 | docs/03-business-rules/05-统计指标目录.md:L22 | FR:TEAM-EFF-003；FR:TASK-EST-008 |
| MET-TASK-008 | 实际投入结构；按互斥工作分类汇总有效投入记录 | docs/03-business-rules/05-统计指标目录.md:L23 | FR:TEAM-EFF-002；FR:TEAM-EFF-001；FR:OPS-EFF-002 |
| MET-QC-001 | 当前门禁阻断数；当前有效的独立门禁阻断事项数 | docs/03-business-rules/05-统计指标目录.md:L24 | FR:GATE-D015；FR:WB-PROG-004 |
| MET-QC-002 | 门禁首次通过率；首次正式提交满足条件的对象比例 | docs/03-business-rules/05-统计指标目录.md:L25 | FR:CL-D016；FR:GATE-D016；FR:WB-PROG-004 |
| MET-QC-003 | 平均阻断周期；已解除阻断事项的平均持续时间 | docs/03-business-rules/05-统计指标目录.md:L26 | FR:GATE-D016；FR:TEAM-EFF-006 |
| MET-QC-004 | Commit 完整审查率；完整审查的必需提交 / 应审查提交 | docs/03-business-rules/05-统计指标目录.md:L27 | FR:ACR-SCAN-007；FR:ACR-BASE-001 |
| MET-QC-005 | 基线审查覆盖率；当前有效审查范围 / 必需审查范围 | docs/03-business-rules/05-统计指标目录.md:L28 | FR:ACR-BASE-007；FR:WB-PROG-005 |
| MET-QC-006 | 未闭环阻断问题数；当前基线未经合法处置的阻断问题 | docs/03-business-rules/05-统计指标目录.md:L29 | FR:ACR-BASE-008；FR:WB-PROG-005 |
| MET-QC-007 | 有效问题整改率；指定问题集合中实际修复问题的比例 | docs/03-business-rules/05-统计指标目录.md:L30 | FR:ACR-FIX-005；FR:ACR-FIX-012 |
| MET-QC-008 | Review 误报率；确认误报数 / 已完成有效性核验的问题数 | docs/03-business-rules/05-统计指标目录.md:L31 | FR:ACR-FIX-008；FR:ACR-RPT-006 |
| MET-QC-009 | 当前有效风险接受数；尚未实际修复且授权仍有效的问题数 | docs/03-business-rules/05-统计指标目录.md:L32 | FR:ACR-FIX-011；FR:ACR-RPT-008 |
| MET-QC-010 | 已修复问题复发率；具备适用观察条件的修复问题中发生复发的比例 | docs/03-business-rules/05-统计指标目录.md:L33 | FR:ACR-ISSUE-009；FR:ACR-RPT-006 |
| MET-REL-001 | 在途版本数量；尚未关闭或终止的有效应用版本 | docs/03-business-rules/05-统计指标目录.md:L34 | FR:REL-CORE-006；FR:WB-SYS-003 |
| MET-REL-002 | 正常定版率；按正式考核规则计算 | docs/03-business-rules/05-统计指标目录.md:L35 | FR:REL-ASSESS-005；FR:WB-PROG-006 |
| MET-REL-003 | 重定版行为次数；实际有效重定版记录数 | docs/03-business-rules/05-统计指标目录.md:L36 | FR:REL-REFREEZE-008 |
| MET-REL-004 | 重定版考核次数；根据适用考核制度认定的次数 | docs/03-business-rules/05-统计指标目录.md:L37 | FR:REL-ASSESS-004 |
| MET-REL-005 | 版本按期交付率；按批准窗口完成规定交付的版本比例 | docs/03-business-rules/05-统计指标目录.md:L38 | FR:REL-PLAN-007；FR:REL-VERIFY-005 |
| MET-REL-006 | 投产执行成功率；按规定成功标准确认的有效投产批次比例 | docs/03-business-rules/05-统计指标目录.md:L39 | FR:REL-DEPLOY-004 |
| MET-REL-007 | 投产回退比例；发生回退的有效执行批次比例 | docs/03-business-rules/05-统计指标目录.md:L40 | FR:REL-DEPLOY-007 |
| MET-REL-008 | 生产验证完成率；已完成规定验证的适用交付对象比例 | docs/03-business-rules/05-统计指标目录.md:L41 | FR:REL-VERIFY-005；FR:REL-VERIFY-002；FR:REL-VERIFY-003 |
| MET-OPS-001 | 生产事件数量；本期独立有效生产事件数 | docs/03-business-rules/05-统计指标目录.md:L42 | FR:INC-CORE-001；FR:WB-SYS-005 |
| MET-OPS-002 | 平均发现耗时；已知发生时间事件的发生至发现平均时长 | docs/03-business-rules/05-统计指标目录.md:L43 | FR:INC-CORE-005；FR:OPS-EFF-004 |
| MET-OPS-003 | 平均响应耗时；发现至首次有效响应的平均时长 | docs/03-business-rules/05-统计指标目录.md:L44 | FR:INC-RESP-001；FR:INC-CORE-005；FR:OPS-EFF-004 |
| MET-OPS-004 | 平均恢复耗时；按批准口径计算的业务恢复平均时长 | docs/03-business-rules/05-统计指标目录.md:L45 | FR:INC-RESP-008；FR:OPS-EFF-004 |
| MET-OPS-005 | 重复事件占比；本期已确认复发事件占有效事件的比例 | docs/03-business-rules/05-统计指标目录.md:L46 | FR:PRB-CORE-010；FR:OPS-EFF-005 |
| MET-OPS-006 | 永久修复完成率；指定问题集合中完成有效永久修复的比例 | docs/03-business-rules/05-统计指标目录.md:L47 | FR:PRB-FIX-007；FR:OPS-EFF-005 |
| MET-OPS-007 | 缺陷补救维护次数；由系统缺陷引起的有效维护操作数 | docs/03-business-rules/05-统计指标目录.md:L48 | FR:OPS-CORE-003；FR:OPS-EFF-006 |
| MET-OPS-008 | 维护一次执行成功率；首次有效执行达到规定成功条件的维护比例 | docs/03-business-rules/05-统计指标目录.md:L49 | FR:OPS-EXEC-006；FR:OPS-EFF-007 |
| MET-OPS-009 | 计划外运维投入占比；计划外运维实际投入 / 团队总实际投入 | docs/03-business-rules/05-统计指标目录.md:L50 | FR:OPS-EFF-002；FR:TEAM-EFF-002；FR:OPS-EFF-008 |
| MET-OPS-010 | 临时措施逾期数；超过批准恢复期限且未完成恢复的有效措施数 | docs/03-business-rules/05-统计指标目录.md:L51 | FR:OPS-PARAM-004；FR:OPS-VERIFY-007 |

## 候选端到端验收主线（16）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| E2E-001 | 正常需求实施；需求接收 → 分析 → 立项 → 计划 → 开发 → 测试 → 投产 → 关闭 | docs/05-acceptance/03-跨专题端到端验收场景.md:L8 | FR:REQ-REG-001；FR:REQ-ANA-003；FR:REQ-ANA-010；FR:REQ-PLN-006；FR:REQ-DES-005；FR:REQ-DEV-008；FR:REQ-TST-007；FR:REQ-TST-009；FR:REQ-DEL-009 |
| E2E-002 | 研发资源冲突；任务容量不足 → 风险传播 → 资源协调 → 计划调整 | docs/05-acceptance/03-跨专题端到端验收场景.md:L9 | FR:TEAM-CAP-007；FR:TEAM-CAP-009；FR:WB-TEAM-006；FR:TASK-RISK-007；FR:REQ-CHG-004 |
| E2E-003 | AI Review 阻断；提交代码 → 增量审查 → 整改 → 复核 → 研发准出 | docs/05-acceptance/03-跨专题端到端验收场景.md:L10 | FR:ACR-SCAN-001；FR:ACR-ISSUE-001；FR:ACR-FIX-005；FR:ACR-BASE-008；FR:REQ-DEV-008 |
| E2E-004 | Review 争议；不整改理由 → AI 复核 → 独立裁决 → 有效结论 | docs/05-acceptance/03-跨专题端到端验收场景.md:L11 | FR:ACR-FIX-006；FR:ACR-FIX-007；FR:ACR-FIX-009；FR:ACR-FIX-010 |
| E2E-005 | 需求关键变更；变更审批 → 新基线 → 检查失效 → 重新确认 | docs/05-acceptance/03-跨专题端到端验收场景.md:L12 | FR:REQ-CHG-001；FR:REQ-CHG-006；FR:REQ-CHG-007；FR:REQ-CHG-008；FR:SYS-BASE-006 |
| E2E-006 | 版本范围调整；需求移出 → 代码及脚本核验 → 版本门禁重算 | docs/05-acceptance/03-跨专题端到端验收场景.md:L13 | FR:REL-SCOPE-006；FR:REL-SCOPE-007；FR:REL-SCOPE-008；FR:REL-GATE-005 |
| E2E-007 | 程序重定版；定版后发现缺陷 → 修复 → Review → 回归 → 重新定版 | docs/05-acceptance/03-跨专题端到端验收场景.md:L14 | FR:REL-REFREEZE-001；FR:REL-REFREEZE-004；FR:REL-REFREEZE-007；FR:REL-BASE-007 |
| E2E-008 | 正常投产；程序、材料、测试定版 → ITSM → 投产 → 技术验证 | docs/05-acceptance/03-跨专题端到端验收场景.md:L15 | FR:REL-BASE-007；FR:REL-MAT-007；FR:REL-TEST-007；FR:REL-ITSM-002；FR:REL-DEPLOY-004；FR:REL-VERIFY-002 |
| E2E-009 | 投产失败；部分发布 → 异常决策 → 回退 → 恢复验证 | docs/05-acceptance/03-跨专题端到端验收场景.md:L16 | FR:REL-DEPLOY-004；FR:REL-DEPLOY-005；FR:REL-DEPLOY-006；FR:REL-DEPLOY-007 |
| E2E-010 | 生产问题治理；生产事件 → 应急维护 → 根因分析 → 永久修复 | docs/05-acceptance/03-跨专题端到端验收场景.md:L17 | FR:INC-CORE-001；FR:INC-RESP-006；FR:PRB-CORE-006；FR:PRB-FIX-002；FR:PRB-FIX-007 |
| E2E-011 | 高风险生产维护；申请 → 脚本 → 独立复核 → 正式授权 → 执行验证 | docs/05-acceptance/03-跨专题端到端验收场景.md:L18 | FR:OPS-CORE-001；FR:OPS-SCRIPT-005；FR:OPS-APP-004；FR:OPS-EXEC-001；FR:OPS-VERIFY-003 |
| E2E-012 | 生产经验反馈；根因及复盘 → CheckList、Review 规则 → 验证发布 | docs/05-acceptance/03-跨专题端到端验收场景.md:L19 | FR:PRB-RCA-005；FR:PRB-RCA-006；FR:PRB-RCA-007；FR:SYS-TPL-005 |
| E2E-013 | 跨系统资源协调；共享人员冲突 → 容量分析 → 授权调整 | docs/05-acceptance/03-跨专题端到端验收场景.md:L20 | FR:TEAM-CAP-008；FR:WB-MULTI-003；FR:TEAM-CAP-010；FR:WB-TEAM-006 |
| E2E-014 | 管理报告生成；业务事实 → 指标计算 → 快照 → 审核报告 | docs/05-acceptance/03-跨专题端到端验收场景.md:L21 | FR:MET-CORE-003；FR:MET-HIST-001；FR:RPT-CORE-004；FR:RPT-CORE-005 |
| E2E-015 | 历史迁移；Excel 预检查 → 合并 → 在途接管 → 统计核验 | docs/05-acceptance/03-跨专题端到端验收场景.md:L22 | FR:SYS-IMP-002；FR:SYS-IMP-003；FR:SYS-IMP-007；FR:SYS-IMP-008 |
| E2E-016 | 异常及安全保障；外部服务或 AI 故障 → 业务隔离 → 合法恢复 | docs/05-acceptance/03-跨专题端到端验收场景.md:L23 | NFR:NFR-REL-002；NFR:NFR-REL-005；NFR:NFR-REL-006；NFR:NFR-SEC-005 |

## 原业务规则及检查项（224）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| CL:RC-001 | 来源 | docs/02-requirements/02-需求全生命周期管理.md:L20 | FR:REQ-REG-003 |
| CL:RC-002 | 原始材料 | docs/02-requirements/02-需求全生命周期管理.md:L20 | FR:REQ-REG-006 |
| CL:RC-003 | 系统归属 | docs/02-requirements/02-需求全生命周期管理.md:L20 | FR:REQ-REG-005 |
| CL:RC-004 | 重复 | docs/02-requirements/02-需求全生命周期管理.md:L20 | FR:REQ-REG-007 |
| CL:RC-005 | BA 分配 | docs/02-requirements/02-需求全生命周期管理.md:L20 | FR:REQ-REG-008；FR:REQ-ANA-001 |
| CL:RA-001 | 背景目的 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-002 |
| CL:RA-002 | 流程职责 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-002；FR:REQ-ANA-001 |
| CL:RA-003 | 新增/修改 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-002 |
| CL:RA-004 | 复用 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005 |
| CL:RA-005 | 正常异常边界 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-002 |
| CL:RA-006 | 争议 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-004 |
| CL:RA-007 | 关联系统 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005；FR:REQ-PLN-008 |
| CL:RA-008 | 中断续作 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005 |
| CL:RA-009 | 账务补偿 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005 |
| CL:RA-010 | 数据标准 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005；FR:SYS-DATA-008 |
| CL:RA-011 | 接口缓存批量公共组件 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005；FR:REQ-DES-002 |
| CL:RA-012 | 存量兼容 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-005 |
| CL:RA-013 | 验收标准 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-006 |
| CL:RA-014 | 需规评审 | docs/02-requirements/02-需求全生命周期管理.md:L21 | FR:REQ-ANA-008 |
| CL:RP-001 | 需规评审 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-ANA-008 |
| CL:RP-002 | 范围 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-ANA-002 |
| CL:RP-003 | 工作量资源 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-PLN-002；FR:REQ-PLN-004 |
| CL:RP-004 | 立项材料 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-ANA-009 |
| CL:RP-005 | 外部立项 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-ANA-009 |
| CL:RP-006 | 提前研发授权 | docs/02-requirements/02-需求全生命周期管理.md:L22 | FR:REQ-ANA-010 |
| CL:PL-001 | WBS | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-001 |
| CL:PL-002 | 责任人 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-003 |
| CL:PL-003 | 工作量 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-002 |
| CL:PL-004 | 技能匹配 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:TEAM-CAP-006 |
| CL:PL-005 | 资源冲突 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-004 |
| CL:PL-006 | 外部依赖 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-008 |
| CL:PL-007 | 里程碑 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-006 |
| CL:PL-008 | 版本窗口 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-007 |
| CL:PL-009 | 风险 | docs/02-requirements/02-需求全生命周期管理.md:L23 | FR:REQ-PLN-009 |
| CL:TD-001 | 复用 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-002；FR:REQ-DES-004 |
| CL:TD-002 | 需求符合 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-005 |
| CL:TD-003 | 公共组件 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-002 |
| CL:TD-004 | 缓存一致 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-005 | 事务 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-006 | 幂等并发 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-007 | 批量续作 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-008 | 接口兼容重试 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-009 | 字典元数据 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004；FR:SYS-DATA-008 |
| CL:TD-010 | 存量 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-002 |
| CL:TD-011 | 安全脱敏 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-012 | 资金额度账务 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-004 |
| CL:TD-013 | 数据库回退 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-003；FR:REL-MAT-005 |
| CL:TD-014 | 网络 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-002 |
| CL:TD-015 | 可测试性 | docs/02-requirements/02-需求全生命周期管理.md:L24 | FR:REQ-DES-005 |
| CL:DV-001 | 按设计实施 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-005 |
| CL:DV-002 | 自测 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-005 |
| CL:DV-003 | 异常边界 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-005 |
| CL:DV-004 | 公共影响 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-002；FR:REQ-DES-004 |
| CL:DV-005 | 标准 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-002；FR:SYS-DATA-008 |
| CL:DV-006 | 联调 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-005 |
| CL:DV-007 | 缓存事务批量 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-002；FR:ACR-CTX-004 |
| CL:DV-008 | Review确认 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-004 |
| CL:DV-009 | 阻断整改/豁免 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-004；FR:ACR-BASE-008 |
| CL:DV-010 | Commit归属 | docs/02-requirements/02-需求全生命周期管理.md:L25 | FR:REQ-DEV-003 |
| CL:DG-001 | 必需任务 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:TASK-QC-007 |
| CL:DG-002 | 人员检查 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:REQ-DEV-002 |
| CL:DG-003 | 范围一致 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:ACR-BASE-006 |
| CL:DG-004 | 自测联调 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:REQ-DEV-005 |
| CL:DG-005 | 当前基线审查 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:ACR-BASE-007 |
| CL:DG-006 | 问题确认 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:ACR-FIX-001 |
| CL:DG-007 | 阻断闭环 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:ACR-BASE-008 |
| CL:DG-008 | 提测材料 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:REQ-DEV-007 |
| CL:DG-009 | 环境依赖 | docs/02-requirements/02-需求全生命周期管理.md:L26 | FR:REQ-TST-001 |
| CL:ST-001 | 测试范围 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-002 |
| CL:ST-002 | 业务规则 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-010 |
| CL:ST-003 | 异常边界 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-002 |
| CL:ST-004 | 公共回归 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-005 |
| CL:ST-005 | 阻断缺陷 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-007 |
| CL:ST-006 | 遗留风险 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-007；FR:EX-D003 |
| CL:ST-007 | 新增代码Review | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-005 |
| CL:ST-008 | 基线一致 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-006 |
| CL:ST-009 | 专项测试 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-002 |
| CL:ST-010 | 报告 | docs/02-requirements/02-需求全生命周期管理.md:L27 | FR:REQ-TST-006 |
| CL:RD-001 | 交付范围 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REQ-DEL-001；FR:REL-SCOPE-002 |
| CL:RD-002 | 正式版本 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REQ-DEL-002 |
| CL:RD-003 | 代码配置基线 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-BASE-001；FR:REL-MAT-006 |
| CL:RD-004 | 脚本 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-MAT-003 |
| CL:RD-005 | 网络环境 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-MAT-003 |
| CL:RD-006 | 顺序依赖 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-DEPLOY-002 |
| CL:RD-007 | 回退 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-MAT-005 |
| CL:RD-008 | 验证责任 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-VERIFY-002 |
| CL:RD-009 | 测试验收 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-TEST-007 |
| CL:RD-010 | 阻断风险 | docs/02-requirements/02-需求全生命周期管理.md:L28 | FR:REL-GATE-005 |
| CL:PV-001 | 实际发布 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-DEPLOY-004 |
| CL:PV-002 | 数据库配置 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-VERIFY-002 |
| CL:PV-003 | 接口 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-VERIFY-002 |
| CL:PV-004 | 业务功能 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REQ-DEL-007 |
| CL:PV-005 | 批量 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-VERIFY-004 |
| CL:PV-006 | 监控日志 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-VERIFY-002 |
| CL:PV-007 | 资金数据 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REL-VERIFY-002 |
| CL:PV-008 | 业务确认 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:REQ-DEL-007 |
| CL:PV-009 | 应急问题 | docs/02-requirements/02-需求全生命周期管理.md:L29 | FR:INC-CORE-001；FR:REL-VERIFY-006 |
| CL:CR-001 | 全部范围 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-009 |
| CL:CR-002 | 版本交付 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-005 |
| CL:CR-003 | 技术验证 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-006 |
| CL:CR-004 | 业务验证 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-007 |
| CL:CR-005 | 阻断问题 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-009 |
| CL:CR-006 | 遗留治理 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-010 |
| CL:CR-007 | 实际工作量 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-MGT-004 |
| CL:CR-008 | 归档 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-DEL-010 |
| CL:CR-009 | 外部关闭 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:REQ-ANA-009；FR:REQ-DEL-009 |
| CL:CR-010 | 复盘 | docs/02-requirements/02-需求全生命周期管理.md:L30 | FR:PRB-RCA-002 |
| BR:TASK-BR-001 | 每个执行任务唯一主负责人 | docs/02-requirements/03-任务及人力资源管理.md:L10 | FR:TASK-LIFE-001 |
| BR:TASK-BR-002 | 允许多个协作人员，明确各自投入 | docs/02-requirements/03-任务及人力资源管理.md:L11 | FR:TASK-LIFE-001；FR:TASK-EST-005 |
| BR:TASK-BR-003 | 汇总工作包不重复登记子任务工作量 | docs/02-requirements/03-任务及人力资源管理.md:L12 | FR:TASK-WBS-008；FR:TASK-EST-003 |
| BR:TASK-BR-004 | 任务具有明确完成标准 | docs/02-requirements/03-任务及人力资源管理.md:L13 | FR:TASK-WBS-007 |
| BR:TASK-BR-005 | 必需任务不得未经审批直接删除 | docs/02-requirements/03-任务及人力资源管理.md:L14 | FR:TASK-LIFE-004；FR:TASK-LIFE-006 |
| BR:TASK-BR-006 | 任务调整不得绕过需求及计划基线 | docs/02-requirements/03-任务及人力资源管理.md:L15 | FR:TASK-LIFE-006；FR:TASK-EST-004 |
| BR:TASK-BR-007 | 允许跨阶段任务，明确影响门禁 | docs/02-requirements/03-任务及人力资源管理.md:L16 | FR:TASK-QC-007 |
| BR:TASK-BR-008 | 不允许循环依赖 | docs/02-requirements/03-任务及人力资源管理.md:L29 | FR:TASK-PLAN-004 |
| BR:TASK-BR-009 | 任务不得依赖自身 | docs/02-requirements/03-任务及人力资源管理.md:L30 | FR:TASK-PLAN-004 |
| BR:TASK-BR-010 | 必需前置依赖未满足不得正常开始受约束活动 | docs/02-requirements/03-任务及人力资源管理.md:L31 | FR:TASK-PLAN-003 |
| BR:TASK-BR-011 | 允许提前准备但正式完成须满足依赖 | docs/02-requirements/03-任务及人力资源管理.md:L32 | FR:TASK-PLAN-003；FR:REQ-DES-007 |
| BR:TASK-BR-012 | 前置延期重新评估后续及里程碑 | docs/02-requirements/03-任务及人力资源管理.md:L33 | FR:TASK-RISK-006；FR:TASK-PLAN-009 |
| BR:TASK-BR-013 | 关键任务取消、移除、延期评估交付影响 | docs/02-requirements/03-任务及人力资源管理.md:L34 | FR:TASK-LIFE-004；FR:TASK-RISK-007 |
| BR:TASK-BR-014 | 外部依赖明确内部跟进人 | docs/02-requirements/03-任务及人力资源管理.md:L35 | FR:REQ-PLN-008 |
| BR:TASK-BR-015 | 依赖调整留痕 | docs/02-requirements/03-任务及人力资源管理.md:L36 | FR:TASK-PLAN-003；FR:TASK-LIFE-009 |
| CL:SQL-CL-001 | 脚本是否符合批准的业务维护目标 | docs/02-requirements/06-生产问题与生产维护.md:L41 | FR:OPS-CORE-005；FR:OPS-SCRIPT-005 |
| CL:SQL-CL-002 | 维护对象及适用环境是否正确 | docs/02-requirements/06-生产问题与生产维护.md:L42 | FR:OPS-CORE-006；FR:OPS-EXEC-002 |
| CL:SQL-CL-003 | 操作条件及数据范围是否明确 | docs/02-requirements/06-生产问题与生产维护.md:L43 | FR:OPS-PARAM-005 |
| CL:SQL-CL-004 | 是否完成必要的操作前数据核验 | docs/02-requirements/06-生产问题与生产维护.md:L44 | FR:OPS-EXEC-002 |
| CL:SQL-CL-005 | 预计影响数据数量及允许偏差是否明确 | docs/02-requirements/06-生产问题与生产维护.md:L45 | FR:OPS-SCRIPT-008 |
| CL:SQL-CL-006 | 是否存在非预期的大范围数据变更风险 | docs/02-requirements/06-生产问题与生产维护.md:L46 | FR:OPS-CORE-007；FR:OPS-SCRIPT-008 |
| CL:SQL-CL-007 | 是否影响关联业务数据及状态 | docs/02-requirements/06-生产问题与生产维护.md:L47 | FR:OPS-PARAM-007 |
| CL:SQL-CL-008 | 是否涉及资金、账务及额度一致性 | docs/02-requirements/06-生产问题与生产维护.md:L48 | FR:OPS-CORE-007；FR:OPS-SCRIPT-006 |
| CL:SQL-CL-009 | 多个操作步骤的事务及执行顺序是否合理 | docs/02-requirements/06-生产问题与生产维护.md:L49 | FR:OPS-SCRIPT-004；FR:OPS-SCRIPT-006 |
| CL:SQL-CL-010 | 是否考虑重复执行及部分失败风险 | docs/02-requirements/06-生产问题与生产维护.md:L50 | FR:OPS-EXEC-006；FR:OPS-EXEC-008 |
| CL:SQL-CL-011 | 是否具备合法的数据留存及恢复依据 | docs/02-requirements/06-生产问题与生产维护.md:L51 | FR:OPS-SCRIPT-011 |
| CL:SQL-CL-012 | 是否具有适用的回退或补偿措施 | docs/02-requirements/06-生产问题与生产维护.md:L52 | FR:OPS-SCRIPT-011 |
| CL:SQL-CL-013 | 是否明确操作后验证方式及判断标准 | docs/02-requirements/06-生产问题与生产维护.md:L53 | FR:OPS-VERIFY-001 |
| CL:SQL-CL-014 | 是否存在敏感数据暴露风险 | docs/02-requirements/06-生产问题与生产维护.md:L54 | FR:OPS-SEC-003 |
| CL:SQL-CL-015 | 是否完成必要的独立复核及留痕 | docs/02-requirements/06-生产问题与生产维护.md:L55 | FR:OPS-SCRIPT-005 |
| BR:MT-GATE-001 | 维护申请及操作范围已批准 | docs/02-requirements/06-生产问题与生产维护.md:L61 | FR:OPS-APP-001；FR:OPS-EXEC-001 |
| BR:MT-GATE-002 | 适用正式 ITSM 授权有效 | docs/02-requirements/06-生产问题与生产维护.md:L62 | FR:OPS-APP-004；FR:OPS-APP-006 |
| BR:MT-GATE-003 | 实际执行人员具有相应授权 | docs/02-requirements/06-生产问题与生产维护.md:L63 | FR:OPS-EXEC-004 |
| BR:MT-GATE-004 | 实际执行脚本与批准基线一致 | docs/02-requirements/06-生产问题与生产维护.md:L64 | FR:OPS-EXEC-003 |
| BR:MT-GATE-005 | 操作环境及维护对象符合要求 | docs/02-requirements/06-生产问题与生产维护.md:L65 | FR:OPS-EXEC-002 |
| BR:MT-GATE-006 | 实际数据范围满足批准的执行条件 | docs/02-requirements/06-生产问题与生产维护.md:L66 | FR:OPS-EXEC-002 |
| BR:MT-GATE-007 | 适用的独立复核及 AI 审查已完成 | docs/02-requirements/06-生产问题与生产维护.md:L67 | FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-007 |
| BR:MT-GATE-008 | 必需的数据留存及恢复准备已完成 | docs/02-requirements/06-生产问题与生产维护.md:L68 | FR:OPS-SCRIPT-011 |
| BR:MT-GATE-009 | 回退、补偿及异常处理方案有效 | docs/02-requirements/06-生产问题与生产维护.md:L69 | FR:OPS-SCRIPT-011；FR:OPS-EXEC-010 |
| BR:MT-GATE-010 | 不存在未经合法处置的阻断风险 | docs/02-requirements/06-生产问题与生产维护.md:L70 | FR:OPS-EXEC-001；FR:OPS-CORE-007 |
| BR:MT-GATE-011 | 其他前置依赖及维护窗口满足要求 | docs/02-requirements/06-生产问题与生产维护.md:L71 | FR:OPS-CORE-009；FR:OPS-EXEC-001 |
| BR:ACR-GATE-001 | 当前待提测代码基线已确认 | docs/02-requirements/04-AI代码审查.md:L32 | FR:REQ-DEV-006 |
| BR:ACR-GATE-002 | 实际变更范围与需求交付范围完成核验 | docs/02-requirements/04-AI代码审查.md:L33 | FR:ACR-BASE-006 |
| BR:ACR-GATE-003 | 所有必需代码范围完成有效审查 | docs/02-requirements/04-AI代码审查.md:L34 | FR:ACR-BASE-007 |
| BR:ACR-GATE-004 | 所有要求责任人确认的问题已确认 | docs/02-requirements/04-AI代码审查.md:L35 | FR:ACR-FIX-001 |
| BR:ACR-GATE-005 | 不存在未经合法处理的阻断问题 | docs/02-requirements/04-AI代码审查.md:L36 | FR:ACR-BASE-008 |
| BR:ACR-GATE-006 | 必需整改及理由复核已完成 | docs/02-requirements/04-AI代码审查.md:L37 | FR:ACR-FIX-005；FR:ACR-FIX-007 |
| BR:ACR-GATE-007 | 必需人工裁决及独立审核已完成 | docs/02-requirements/04-AI代码审查.md:L38 | FR:ACR-FIX-009；FR:ACR-FIX-010 |
| BR:ACR-GATE-008 | 审查及豁免对当前基线仍有效 | docs/02-requirements/04-AI代码审查.md:L39 | FR:ACR-BASE-005；FR:ACR-FIX-011 |
| BR:ACR-GATE-009 | 未完成及异常检查按授权应急规则处置 | docs/02-requirements/04-AI代码审查.md:L40 | FR:ACR-BASE-012 |
| BR:REL-BR-001 | 版本必须明确所属应用系统及投产窗口 | docs/02-requirements/05-版本及投产管理.md:L19 | FR:REL-CORE-001；FR:REL-CORE-002 |
| BR:REL-BR-002 | 正式纳入范围需要记录明确交付单元 | docs/02-requirements/05-版本及投产管理.md:L20 | FR:REL-SCOPE-002 |
| BR:REL-BR-003 | 同一交付单元不得同时被多个实际投产版本重复交付 | docs/02-requirements/05-版本及投产管理.md:L21 | FR:REL-SCOPE-003；FR:REL-VERIFY-005 |
| BR:REL-BR-004 | 允许交付单元关联多个候选投产计划，但正式执行范围必须明确 | docs/02-requirements/05-版本及投产管理.md:L22 | FR:REL-SCOPE-001；FR:REL-SCOPE-002 |
| BR:REL-BR-005 | 已锁定范围的关键变更必须审批 | docs/02-requirements/05-版本及投产管理.md:L23 | FR:REL-SCOPE-004；FR:REL-SCOPE-005 |
| BR:REL-BR-006 | 移出需求必须核验程序、脚本、配置及共享代码影响 | docs/02-requirements/05-版本及投产管理.md:L24 | FR:REL-SCOPE-007 |
| BR:REL-BR-007 | 版本范围变化后必须重新计算受影响的质量门禁 | docs/02-requirements/05-版本及投产管理.md:L25 | FR:REL-SCOPE-008 |
| BR:REL-BR-008 | 已实际交付的历史范围不得通过普通编辑覆盖 | docs/02-requirements/05-版本及投产管理.md:L26 | FR:REL-CORE-008；FR:REL-VERIFY-008 |
| CL:PF-001 | 本次纳入的需求交付范围是否明确 | docs/02-requirements/05-版本及投产管理.md:L35 | FR:REL-SCOPE-002 |
| CL:PF-002 | 各需求是否达到当前节点规定的研发准备要求 | docs/02-requirements/05-版本及投产管理.md:L36 | FR:REL-BASE-007 |
| CL:PF-003 | 程序涉及的仓库及代码版本是否明确 | docs/02-requirements/05-版本及投产管理.md:L37 | FR:REL-BASE-001；FR:REL-BASE-002 |
| CL:PF-004 | 程序制品是否能够追溯到对应代码基线 | docs/02-requirements/05-版本及投产管理.md:L38 | FR:REL-BASE-003 |
| CL:PF-005 | 是否存在未关联或未经确认的代码 | docs/02-requirements/05-版本及投产管理.md:L39 | FR:REL-BASE-005 |
| CL:PF-006 | 已移出需求的相关代码是否得到合法处理 | docs/02-requirements/05-版本及投产管理.md:L40 | FR:REL-SCOPE-007 |
| CL:PF-007 | 当前版本代码是否完成规定的 AI Review | docs/02-requirements/05-版本及投产管理.md:L41 | FR:REL-BASE-006 |
| CL:PF-008 | 是否存在未闭环的阻断 Review 问题 | docs/02-requirements/05-版本及投产管理.md:L42 | FR:ACR-BASE-008 |
| CL:PF-009 | 是否完成公共组件及跨模块影响检查 | docs/02-requirements/05-版本及投产管理.md:L43 | FR:REL-BASE-004 |
| CL:PF-010 | 是否明确程序依赖及发布兼容性 | docs/02-requirements/05-版本及投产管理.md:L44 | FR:REL-BASE-004 |
| CL:PF-011 | 是否存在不符合要求的环境配置或调试代码 | docs/02-requirements/05-版本及投产管理.md:L45 | FR:REL-BASE-007 |
| CL:PF-012 | 是否完成程序定版正式确认及留痕 | docs/02-requirements/05-版本及投产管理.md:L46 | FR:REL-BASE-008 |
| CL:MF-001 | 正式投产材料是否齐全 | docs/02-requirements/05-版本及投产管理.md:L52 | FR:REL-MAT-007 |
| CL:MF-002 | 投产材料是否对应当前程序及范围基线 | docs/02-requirements/05-版本及投产管理.md:L53 | FR:REL-MAT-006 |
| CL:MF-003 | 数据库脚本是否完成独立复核 | docs/02-requirements/05-版本及投产管理.md:L54 | FR:REL-MAT-004 |
| CL:MF-004 | 脚本执行顺序及影响范围是否明确 | docs/02-requirements/05-版本及投产管理.md:L55 | FR:REL-MAT-003；FR:REL-DEPLOY-002 |
| CL:MF-005 | 是否具有适用的回退或补偿方案 | docs/02-requirements/05-版本及投产管理.md:L56 | FR:REL-MAT-005 |
| CL:MF-006 | 配置变更及环境差异是否确认 | docs/02-requirements/05-版本及投产管理.md:L57 | FR:REL-MAT-003 |
| CL:MF-007 | 网络策略及外部依赖是否明确 | docs/02-requirements/05-版本及投产管理.md:L58 | FR:REL-MAT-003 |
| CL:MF-008 | 投产操作步骤及责任人员是否明确 | docs/02-requirements/05-版本及投产管理.md:L59 | FR:REL-DEPLOY-001；FR:REL-DEPLOY-002 |
| CL:MF-009 | 技术验证方案是否完整 | docs/02-requirements/05-版本及投产管理.md:L60 | FR:REL-MAT-005；FR:REL-VERIFY-001 |
| CL:MF-010 | 是否存在不适用但未经确认的材料 | docs/02-requirements/05-版本及投产管理.md:L61 | FR:REL-MAT-007；FR:CL-D013 |
| CL:MF-011 | 材料是否完成规定审批 | docs/02-requirements/05-版本及投产管理.md:L62 | FR:REL-MAT-007 |
| CL:MF-012 | 是否完成正式材料定版及记录 | docs/02-requirements/05-版本及投产管理.md:L63 | FR:REL-MAT-008 |
| CL:TF-001 | 全部必需测试范围是否得到覆盖 | docs/02-requirements/05-版本及投产管理.md:L69 | FR:REL-TEST-001 |
| CL:TF-002 | 是否完成规定 SIT 测试 | docs/02-requirements/05-版本及投产管理.md:L70 | FR:REL-TEST-002 |
| CL:TF-003 | 是否完成适用的 UAT 或其他验收要求 | docs/02-requirements/05-版本及投产管理.md:L71 | FR:REL-TEST-002；FR:REQ-TST-009 |
| CL:TF-004 | 阻断级测试缺陷是否关闭 | docs/02-requirements/05-版本及投产管理.md:L72 | FR:REL-TEST-003 |
| CL:TF-005 | 遗留非阻断风险是否完成合法处置 | docs/02-requirements/05-版本及投产管理.md:L73 | FR:REL-TEST-003 |
| CL:TF-006 | 实际测试程序是否与投产基线一致或具有合法适用依据 | docs/02-requirements/05-版本及投产管理.md:L74 | FR:REL-TEST-006 |
| CL:TF-007 | 定版后代码变更是否完成必要回归 | docs/02-requirements/05-版本及投产管理.md:L75 | FR:REL-REFREEZE-007 |
| CL:TF-008 | 适用的安全、性能及专项测试是否完成 | docs/02-requirements/05-版本及投产管理.md:L76 | FR:REL-TEST-001 |
| CL:TF-009 | 正式测试报告是否齐全并有效 | docs/02-requirements/05-版本及投产管理.md:L77 | FR:REL-TEST-005 |
| CL:TF-010 | 是否完成规定测试定版审批及正式确认 | docs/02-requirements/05-版本及投产管理.md:L78 | FR:REL-TEST-007 |
| CL:TV-001 | 实际发布程序与批准基线一致 | docs/02-requirements/05-版本及投产管理.md:L109 | FR:REL-DEPLOY-004；FR:REL-VERIFY-002 |
| CL:TV-002 | 应用启动及健康状态正常 | docs/02-requirements/05-版本及投产管理.md:L110 | FR:REL-VERIFY-002 |
| CL:TV-003 | 核心服务及接口可用 | docs/02-requirements/05-版本及投产管理.md:L111 | FR:REL-VERIFY-002 |
| CL:TV-004 | 数据库结构变更符合预期 | docs/02-requirements/05-版本及投产管理.md:L112 | FR:REL-VERIFY-002 |
| CL:TV-005 | 数据变更结果正确 | docs/02-requirements/05-版本及投产管理.md:L113 | FR:REL-VERIFY-002 |
| CL:TV-006 | 缓存及数据一致性正常 | docs/02-requirements/05-版本及投产管理.md:L114 | FR:REL-VERIFY-002 |
| CL:TV-007 | 网络及外部系统交互正常 | docs/02-requirements/05-版本及投产管理.md:L115 | FR:REL-VERIFY-002 |
| CL:TV-008 | 日志及监控无未处置的异常 | docs/02-requirements/05-版本及投产管理.md:L116 | FR:REL-VERIFY-002 |
| CL:TV-009 | 日终批量及调度任务正常 | docs/02-requirements/05-版本及投产管理.md:L117 | FR:REL-VERIFY-004 |
| CL:TV-010 | 关键业务及金融数据验证满足要求 | docs/02-requirements/05-版本及投产管理.md:L118 | FR:REL-VERIFY-003 |
| CL:TV-011 | 各需求技术验证结果齐全 | docs/02-requirements/05-版本及投产管理.md:L119 | FR:REL-VERIFY-005 |
| CL:TV-012 | 是否存在未解决的投产异常 | docs/02-requirements/05-版本及投产管理.md:L120 | FR:REL-VERIFY-006 |
| BR:REL-GATE-001 | 投产窗口合法且有效 | docs/02-requirements/05-版本及投产管理.md:L126 | FR:REL-GATE-005；FR:REL-CORE-002 |
| BR:REL-GATE-002 | 当前交付范围已经确认 | docs/02-requirements/05-版本及投产管理.md:L127 | FR:REL-SCOPE-002；FR:REL-GATE-005 |
| BR:REL-GATE-003 | 程序、材料、测试基线完整且相互适用 | docs/02-requirements/05-版本及投产管理.md:L128 | FR:REL-GATE-004 |
| BR:REL-GATE-004 | 适用的需求级交付门禁已经满足 | docs/02-requirements/05-版本及投产管理.md:L129 | FR:REL-GATE-002 |
| BR:REL-GATE-005 | 当前版本完成规定 AI Review 或授权替代审查 | docs/02-requirements/05-版本及投产管理.md:L130 | FR:REL-BASE-006；FR:ACR-BASE-012 |
| BR:REL-GATE-006 | 无未经合法处置的阻断风险 | docs/02-requirements/05-版本及投产管理.md:L131 | FR:REL-GATE-005；FR:EX-D001 |
| BR:REL-GATE-007 | 必需正式 ITSM 审批有效 | docs/02-requirements/05-版本及投产管理.md:L132 | FR:REL-ITSM-002；FR:REL-ITSM-006 |
| BR:REL-GATE-008 | 投产人员及执行方案准备完成 | docs/02-requirements/05-版本及投产管理.md:L133 | FR:REL-DEPLOY-002 |
| BR:REL-GATE-009 | 数据库、配置及回退方案满足要求 | docs/02-requirements/05-版本及投产管理.md:L134 | FR:REL-MAT-003；FR:REL-MAT-005 |
| BR:REL-GATE-010 | 生产技术验证及业务确认安排明确 | docs/02-requirements/05-版本及投产管理.md:L135 | FR:REL-VERIFY-001；FR:REL-VERIFY-003 |
| BR:REL-GATE-011 | 适用的人员级及版本级 CheckList 已满足 | docs/02-requirements/05-版本及投产管理.md:L136 | FR:REL-GATE-002；FR:REL-GATE-003 |
| BR:REL-GATE-012 | 最终内部投产审批已完成 | docs/02-requirements/05-版本及投产管理.md:L137 | FR:REL-GATE-005 |
| BR:REL-GATE-013 | 审批完成后不存在未经核验的关键变更 | docs/02-requirements/05-版本及投产管理.md:L138 | FR:REL-GATE-005；FR:REL-REFREEZE-005 |

## 原一致性分析（18）

| 编号 | 来源原文（条目文字） | 原文件及行 | 被关联需求（间接标注） |
| --- | --- | --- | --- |
| CONS-001 | 研发三级 CheckList 与生产对象检查；保留研发三级模型，公共门禁支持不同业务对象 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L5 | FR:CL-D006；FR:CL-D007；FR:CL-D008；FR:OPS-SCRIPT-006 |
| CONS-002 | 需求完成与版本成功；保留独立交付及验证状态 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L6 | FR:REQ-DEL-005；FR:REQ-DEL-007；FR:REL-VERIFY-005 |
| CONS-003 | 多处基线管理；统一公共基线机制，各业务保留专项属性 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L7 | FR:REQ-CHG-007；FR:ACR-BASE-005；FR:SYS-BASE-001；FR:SYS-BASE-006 |
| CONS-004 | 多处审批需求；统一审批能力，不重复建设 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L8 | FR:APR-D001；FR:SYS-AUD-001；FR:OPS-APP-001 |
| CONS-005 | Review 与维护脚本审查；复用模型及规则能力，人工独立复核不可替代 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L9 | FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-007；FR:ACR-MODEL-001 |
| CONS-006 | 人员任务与运维投入；全局工作量及容量统一，不重复统计 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L10 | FR:TASK-WBS-008；FR:TEAM-CAP-012；FR:OPS-EFF-002；FR:MET-CORE-004 |
| CONS-007 | 风险、阻塞及问题；保持对象语义及关联关系 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L11 | FR:TASK-RISK-003；FR:RISK-CORE-004；FR:PRB-CORE-001 |
| CONS-008 | 待办与任务；待办以源业务结果完成，不重复计算研发投入 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L12 | FR:TASK-WBS-005；FR:TODO-CORE-005；FR:MET-CORE-004 |
| CONS-009 | 外部同步与正式授权；明确来源、时效及真实授权状态 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L13 | FR:REL-ITSM-005；FR:OPS-APP-006；FR:SYS-INT-003 |
| CONS-010 | 工作台与源业务；工作台不建立重复业务状态 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L14 | FR:WB-SYS-008；FR:TODO-CORE-005；FR:WB-PROG-001 |
| CONS-011 | 规则更新与历史实例；版本化、历史保留、授权迁移 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L15 | FR:WF-D015；FR:SYS-TPL-007；FR:SYS-TPL-008 |
| CONS-012 | 指标与正式考核；区分实际事实、统计认定及预测 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L16 | FR:REL-ASSESS-003；FR:REL-ASSESS-007；FR:MET-HIST-003 |
| CONS-013 | REL-GATE 编号重合；保留历史编号，按对象类型区分 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L17 | FR:REL-GATE-001；FR:REL-GATE-002；FR:REL-GATE-003；FR:REL-GATE-004；FR:REL-GATE-005；FR:REL-GATE-006；FR:REL-GATE-007 |
| CONS-014 | AI 建议与正式操作；人工授权及源业务流程约束 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L18 | FR:RPT-CORE-007；FR:RPT-CORE-008；NFR:NFR-SEC-005 |
| CONS-015 | 平台管理员与业务权限；管理权限不等于全业务权限 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L19 | FR:SYS-AUTH-006；FR:SYS-AUD-001；FR:APR-D011 |
| CONS-016 | Excel 迁移与现行质量规则；历史缺失数据不得伪造 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L20 | FR:SYS-IMP-006；FR:SYS-IMP-007；NFR:NFR-CONS-006 |
| CONS-017 | 系统故障与质量门禁；异常或未知不得自动视为通过 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L21 | FR:GATE-D011；FR:ACR-BASE-012；NFR:NFR-REL-005 |
| CONS-018 | 需求数量与实施规模；保留业务需求，归并公共实现 | docs/03-business-rules/02-公共业务规则及一致性分析.md:L22 | FR:SYS-TPL-001；FR:SYS-BASE-001；FR:SYS-AUD-001 |

## SRS 细化规格（10；本会话确认）

| 规格编号 | 用户确认内容 | 被关联需求 |
| --- | --- | --- |
| SRS-Q-001 | 区分主要交付归属与跨单元适用关系，允许共性规格复用 | FR:REQ-ANA-003；FR:REQ-DEL-001；FR:TASK-WBS-003；FR:TASK-WBS-004；FR:REQ-TST-010 |
| SRS-Q-002 | 汇总节点不登记直接投入，实际工作拆分至执行子任务 | FR:TASK-WBS-002；FR:TASK-WBS-008；FR:TASK-EST-003；FR:TASK-EST-005；FR:TEAM-EFF-001 |
| SRS-Q-003 | 普通审批组与必要角色条件分别判断，必需处理条件未满足不得结束 | FR:APR-D003；FR:APR-D004；FR:APR-D005；FR:APR-D001；FR:GATE-D010；FR:TODO-CORE-005 |
| SRS-Q-004 | 保留原始编号，采用对象类型加原始编号作为追踪标识 | FR:REL-GATE-001；FR:REL-GATE-002；FR:REL-GATE-003；FR:REL-GATE-004；FR:REL-GATE-005；FR:REL-GATE-006；FR:REL-GATE-007；FR:REQ-MGT-009 |
| SRS-Q-005 | 共享任务唯一管理，关联多个受益对象，工作量去重且交付独立验证 | FR:TASK-WBS-003；FR:TASK-WBS-004；FR:TASK-LIFE-001；FR:TEAM-CAP-008；FR:OPS-EFF-001；FR:REQ-DEL-001 |
| SRS-Q-006 | 支持主要归属、批准分摊及共享投入独立展示，全局实际投入去重 | FR:TASK-EST-005；FR:TEAM-EFF-001；FR:TEAM-EFF-002；FR:WB-MULTI-003；FR:MET-CORE-004；FR:OPS-EFF-002；FR:REQ-MGT-004 |
| SRS-Q-007 | 建立独立UAT模板，按需求类型及制度确认适用性，必要验收不可自行取消 | FR:REQ-TST-008；FR:REQ-TST-009；FR:REL-TEST-002；FR:REL-TEST-007；FR:CL-D003；FR:CL-D013 |
| SRS-Q-008 | 受影响及适用性未知依据待核验，必需依据未确认前不得放行，有效未受影响结果允许复用 | FR:CL-D015；FR:APR-D013；FR:GATE-D012；FR:GATE-D013；FR:REQ-CHG-008；FR:ACR-BASE-005；FR:ACR-BASE-011；FR:REL-REFREEZE-005；FR:OPS-SCRIPT-009；FR:SYS-BASE-005；FR:SYS-BASE-006；FR:SYS-BASE-007；NFR:NFR-CONS-002 |
| SRS-Q-009 | 普通规则版本锁定，强制制度按正式生效及过渡范围重新核验，不自动追溯历史违规 | FR:WF-D009；FR:WF-D015；FR:CL-D001；FR:ACR-RULE-009；FR:SYS-TPL-003；FR:SYS-TPL-006；FR:SYS-TPL-007；FR:SYS-TPL-008 |
| SRS-Q-010 | 必需关闭条件必须满足，获准延后事项独立跟踪并明确责任期限和验收 | FR:REQ-DEL-009；FR:REQ-DEL-010；FR:INC-RESP-010；FR:PRB-FIX-008；FR:PRB-FIX-009；FR:PRB-RCA-003；FR:OPS-VERIFY-008；FR:REL-VERIFY-007；FR:EX-D007 |

## 56个能力及质量属性分组

| 能力组 | 名称 | 主要归属需求数 | 主要归属需求 |
| --- | --- | --- | --- |
| CAP-C01 | 组织及系统管理 | 9 | FR:TEAM-SKILL-001；FR:SYS-ORG-001；FR:SYS-ORG-002；FR:SYS-ORG-003；FR:SYS-ORG-004；FR:SYS-ORG-005；FR:SYS-ORG-006；FR:SYS-ORG-007；FR:SYS-ORG-008 |
| CAP-C02 | 人员及身份管理 | 9 | FR:ACR-LINK-005；FR:SYS-USER-001；FR:SYS-USER-002；FR:SYS-USER-003；FR:SYS-USER-004；FR:SYS-USER-005；FR:SYS-USER-006；FR:SYS-USER-007；FR:SYS-USER-008 |
| CAP-C03 | 授权及职责分离 | 22 | FR:APR-D011；FR:TEAM-SKILL-002；FR:ACR-REPO-003；FR:ACR-FIX-010；FR:ACR-SEC-001；FR:REL-CORE-004；FR:OPS-CORE-008；FR:OPS-APP-003；FR:OPS-SEC-001；FR:OPS-SEC-002；FR:OPS-SEC-003；FR:WB-CONF-004；FR:WB-CONF-005；FR:WB-CONF-006；FR:SYS-AUTH-001；FR:SYS-AUTH-002；FR:SYS-AUTH-003；FR:SYS-AUTH-004；FR:SYS-AUTH-005；FR:SYS-AUTH-006；FR:SYS-AUTH-007；FR:SYS-AUTH-008 |
| CAP-C04 | 字典及元数据 | 8 | FR:SYS-DATA-001；FR:SYS-DATA-002；FR:SYS-DATA-003；FR:SYS-DATA-004；FR:SYS-DATA-005；FR:SYS-DATA-006；FR:SYS-DATA-007；FR:SYS-DATA-008 |
| CAP-C05 | 业务配置及工作日历 | 10 | FR:TASK-PLAN-002；FR:REL-PLAN-005；FR:SYS-CONF-001；FR:SYS-CONF-002；FR:SYS-CONF-003；FR:SYS-CONF-004；FR:SYS-CONF-005；FR:SYS-CONF-006；FR:SYS-CONF-007；FR:SYS-CONF-008 |
| CAP-C06 | 模板及规则版本 | 23 | FR:WF-D008；FR:WF-D009；FR:WF-D015；FR:CL-D002；FR:TASK-WBS-006；FR:ACR-RULE-002；FR:ACR-RULE-008；FR:ACR-RULE-009；FR:REL-MAT-001；FR:REL-VERIFY-001；FR:REL-ASSESS-001；FR:INC-CORE-003；FR:PRB-RCA-001；FR:OPS-VERIFY-001；FR:WB-CONF-001；FR:SYS-TPL-001；FR:SYS-TPL-002；FR:SYS-TPL-003；FR:SYS-TPL-004；FR:SYS-TPL-005；FR:SYS-TPL-006；FR:SYS-TPL-007；FR:SYS-TPL-008 |
| CAP-C07 | 工作流管理 | 17 | FR:WF-D001；FR:WF-D002；FR:WF-D003；FR:WF-D004；FR:WF-D005；FR:WF-D006；FR:WF-D007；FR:WF-D010；FR:WF-D011；FR:WF-D012；FR:WF-D013；FR:WF-D014；FR:REL-CORE-003；FR:REL-PLAN-001；FR:REL-PLAN-002；FR:REL-PLAN-003；FR:OPS-CORE-004 |
| CAP-C08 | 审批管理 | 21 | FR:APR-D001；FR:APR-D002；FR:APR-D003；FR:APR-D004；FR:APR-D005；FR:APR-D006；FR:APR-D007；FR:APR-D008；FR:APR-D009；FR:APR-D010；FR:APR-D012；FR:APR-D013；FR:REQ-DES-005；FR:REQ-CHG-006；FR:REL-SCOPE-005；FR:REL-SCOPE-006；FR:REL-REFREEZE-004；FR:OPS-APP-001；FR:OPS-APP-002；FR:SYS-AUD-001；FR:SYS-AUD-002 |
| CAP-C09 | CheckList管理 | 20 | FR:CL-D001；FR:CL-D003；FR:CL-D004；FR:CL-D005；FR:CL-D006；FR:CL-D007；FR:CL-D008；FR:CL-D009；FR:CL-D010；FR:CL-D011；FR:CL-D012；FR:CL-D013；FR:CL-D014；FR:CL-D015；FR:CL-D016；FR:REQ-DES-004；FR:REQ-DEV-002；FR:TASK-QC-001；FR:REL-GATE-003；FR:OPS-SCRIPT-006 |
| CAP-C10 | 质量门禁管理 | 30 | FR:GATE-D001；FR:GATE-D002；FR:GATE-D003；FR:GATE-D004；FR:GATE-D005；FR:GATE-D006；FR:GATE-D007；FR:GATE-D008；FR:GATE-D009；FR:GATE-D010；FR:GATE-D011；FR:GATE-D012；FR:GATE-D013；FR:GATE-D014；FR:GATE-D015；FR:GATE-D016；FR:REQ-DES-007；FR:REQ-DEV-008；FR:REQ-TST-001；FR:TASK-QC-007；FR:ACR-BASE-009；FR:REL-BASE-007；FR:REL-MAT-007；FR:REL-TEST-007；FR:REL-DEPLOY-003；FR:REL-GATE-001；FR:REL-GATE-002；FR:REL-GATE-004；FR:REL-GATE-005；FR:OPS-VERIFY-008 |
| CAP-C11 | 风险接受及豁免 | 11 | FR:EX-D001；FR:EX-D002；FR:EX-D003；FR:EX-D004；FR:EX-D005；FR:EX-D006；FR:EX-D007；FR:EX-D009；FR:ACR-FIX-011；FR:ACR-BASE-012；FR:PRB-FIX-008 |
| CAP-C12 | 基线及变更管理 | 29 | FR:EX-D011；FR:REQ-PLN-010；FR:REQ-DES-006；FR:REQ-DEV-006；FR:REQ-TST-006；FR:REQ-CHG-001；FR:REQ-CHG-007；FR:REQ-CHG-008；FR:TASK-EST-004；FR:TASK-QC-006；FR:ACR-BASE-011；FR:REL-SCOPE-004；FR:REL-SCOPE-008；FR:REL-PLAN-007；FR:REL-BASE-008；FR:REL-MAT-008；FR:REL-TEST-008；FR:REL-REFREEZE-005；FR:REL-REFREEZE-006；FR:OPS-SCRIPT-003；FR:OPS-SCRIPT-009；FR:SYS-BASE-001；FR:SYS-BASE-002；FR:SYS-BASE-003；FR:SYS-BASE-004；FR:SYS-BASE-005；FR:SYS-BASE-006；FR:SYS-BASE-007；FR:SYS-BASE-008 |
| CAP-C13 | 风险及阻塞管理 | 17 | FR:WF-D017；FR:REQ-PLN-009；FR:REQ-MGT-003；FR:TASK-RISK-003；FR:TASK-RISK-004；FR:TASK-RISK-007；FR:TASK-RISK-008；FR:REL-GATE-006；FR:INC-IMPACT-008；FR:RISK-CORE-001；FR:RISK-CORE-002；FR:RISK-CORE-003；FR:RISK-CORE-004；FR:RISK-CORE-005；FR:RISK-CORE-006；FR:RISK-CORE-007；FR:RISK-CORE-008 |
| CAP-C14 | 统一待办管理 | 11 | FR:EX-D008；FR:ACR-RPT-004；FR:REL-VERIFY-004；FR:OPS-VERIFY-005；FR:TODO-CORE-001；FR:TODO-CORE-002；FR:TODO-CORE-003；FR:TODO-CORE-005；FR:TODO-CORE-006；FR:TODO-CORE-007；FR:TODO-CORE-008 |
| CAP-C15 | 消息及提醒 | 11 | FR:TASK-RISK-009；FR:ACR-RPT-005；FR:INC-RESP-009；FR:MSG-CORE-001；FR:MSG-CORE-002；FR:MSG-CORE-003；FR:MSG-CORE-004；FR:MSG-CORE-005；FR:MSG-CORE-006；FR:MSG-CORE-007；FR:MSG-CORE-008 |
| CAP-C16 | 外部流程及集成 | 20 | FR:EX-D010；FR:REQ-REG-002；FR:REQ-ANA-009；FR:REL-ITSM-003；FR:REL-ITSM-004；FR:REL-ITSM-005；FR:REL-ITSM-006；FR:REL-ITSM-009；FR:OPS-APP-004；FR:OPS-APP-005；FR:OPS-APP-006；FR:OPS-APP-007；FR:SYS-INT-001；FR:SYS-INT-002；FR:SYS-INT-003；FR:SYS-INT-004；FR:SYS-INT-005；FR:SYS-INT-006；FR:SYS-INT-007；FR:SYS-INT-008 |
| CAP-C17 | 后台业务执行管理 | 4 | FR:ACR-EXEC-003；FR:ACR-EXEC-004；FR:ACR-EXEC-006；FR:ACR-EXEC-008 |
| CAP-C18 | AI模型治理 | 8 | FR:ACR-MODEL-001；FR:ACR-MODEL-002；FR:ACR-MODEL-006；FR:ACR-MODEL-008；FR:ACR-SEC-002；FR:ACR-SEC-003；FR:ACR-SEC-004；FR:OPS-SEC-004 |
| CAP-C19 | 文档及证据管理 | 20 | FR:REQ-REG-006；FR:REQ-ANA-007；FR:REQ-DES-003；FR:REQ-DEV-007；FR:REQ-DEL-010；FR:TASK-QC-002；FR:ACR-SEC-009；FR:REL-MAT-002；FR:REL-TEST-005；FR:REL-VERIFY-008；FR:INC-CORE-004；FR:OPS-SCRIPT-010；FR:OPS-SEC-008；FR:SYS-DOC-001；FR:SYS-DOC-002；FR:SYS-DOC-003；FR:SYS-DOC-004；FR:SYS-DOC-005；FR:SYS-DOC-006；FR:SYS-DOC-008 |
| CAP-C20 | 知识资料管理 | 5 | FR:ACR-CTX-005；FR:ACR-CTX-006；FR:ACR-CTX-009；FR:PRB-RCA-008；FR:SYS-DOC-007 |
| CAP-C21 | 审计及历史追溯 | 22 | FR:WF-D016；FR:REQ-MGT-009；FR:TASK-LIFE-009；FR:ACR-REPO-007；FR:ACR-CTX-010；FR:ACR-SEC-005；FR:ACR-SEC-006；FR:ACR-SEC-007；FR:ACR-SEC-008；FR:REL-CORE-008；FR:REL-GATE-007；FR:OPS-VERIFY-009；FR:OPS-SEC-005；FR:OPS-SEC-006；FR:OPS-SEC-007；FR:WB-CONF-008；FR:SYS-AUD-003；FR:SYS-AUD-004；FR:SYS-AUD-005；FR:SYS-AUD-006；FR:SYS-AUD-007；FR:SYS-AUD-008 |
| CAP-C22 | 数据交换及历史迁移 | 10 | FR:REQ-MGT-007；FR:REQ-MGT-008；FR:SYS-IMP-001；FR:SYS-IMP-002；FR:SYS-IMP-003；FR:SYS-IMP-004；FR:SYS-IMP-005；FR:SYS-IMP-006；FR:SYS-IMP-007；FR:SYS-IMP-008 |
| CAP-C23 | 指标及历史快照 | 26 | FR:TEAM-EFF-001；FR:TEAM-EFF-002；FR:TEAM-EFF-003；FR:TEAM-EFF-004；FR:TEAM-EFF-005；FR:TEAM-EFF-006；FR:TEAM-EFF-007；FR:REL-ASSESS-002；FR:REL-ASSESS-005；FR:OPS-EXEC-007；FR:OPS-EFF-006；FR:MET-CORE-001；FR:MET-CORE-002；FR:MET-CORE-003；FR:MET-CORE-004；FR:MET-CORE-005；FR:MET-CORE-006；FR:MET-CORE-007；FR:MET-CORE-008；FR:MET-HIST-001；FR:MET-HIST-003；FR:MET-HIST-004；FR:MET-HIST-005；FR:MET-HIST-006；FR:MET-HIST-007；FR:MET-HIST-008 |
| CAP-C24 | 报告及管理分析 | 15 | FR:TEAM-EFF-010；FR:ACR-RPT-001；FR:ACR-RPT-002；FR:ACR-RPT-003；FR:REL-ASSESS-008；FR:PRB-RCA-002；FR:OPS-EFF-009；FR:RPT-CORE-001；FR:RPT-CORE-002；FR:RPT-CORE-003；FR:RPT-CORE-004；FR:RPT-CORE-005；FR:RPT-CORE-006；FR:RPT-CORE-007；FR:RPT-CORE-008 |
| CAP-B01 | 需求接收及分析 | 14 | FR:REQ-REG-001；FR:REQ-REG-003；FR:REQ-REG-004；FR:REQ-REG-005；FR:REQ-REG-007；FR:REQ-REG-008；FR:REQ-ANA-001；FR:REQ-ANA-002；FR:REQ-ANA-003；FR:REQ-ANA-004；FR:REQ-ANA-005；FR:REQ-ANA-006；FR:REQ-ANA-008；FR:REQ-ANA-010 |
| CAP-B02 | 需求实施及技术影响管理 | 2 | FR:REQ-DES-002；FR:REQ-DEV-005 |
| CAP-B03 | 测试及业务验收 | 8 | FR:REQ-TST-002；FR:REQ-TST-003；FR:REQ-TST-005；FR:REQ-TST-007；FR:REQ-TST-008；FR:REQ-TST-009；FR:REQ-TST-010；FR:REL-TEST-002 |
| CAP-B04 | 需求交付及生命周期管理 | 7 | FR:REQ-DEL-001；FR:REQ-DEL-007；FR:REQ-DEL-009；FR:REQ-CHG-002；FR:REQ-CHG-003；FR:REQ-CHG-009；FR:REQ-CHG-010 |
| CAP-B05 | WBS及执行任务 | 19 | FR:REQ-PLN-001；FR:REQ-PLN-003；FR:REQ-DES-001；FR:REQ-TST-004；FR:TASK-WBS-001；FR:TASK-WBS-002；FR:TASK-WBS-003；FR:TASK-WBS-004；FR:TASK-WBS-005；FR:TASK-WBS-007；FR:TASK-LIFE-001；FR:TASK-LIFE-002；FR:TASK-LIFE-003；FR:TASK-LIFE-004；FR:TASK-LIFE-005；FR:TASK-LIFE-006；FR:TASK-LIFE-007；FR:REL-PLAN-008；FR:OPS-EFF-001 |
| CAP-B06 | 研发计划及关键路径 | 16 | FR:REQ-PLN-005；FR:REQ-PLN-006；FR:REQ-PLN-008；FR:REQ-CHG-004；FR:TASK-PLAN-001；FR:TASK-PLAN-003；FR:TASK-PLAN-004；FR:TASK-PLAN-005；FR:TASK-PLAN-006；FR:TASK-PLAN-007；FR:TASK-PLAN-008；FR:TASK-PLAN-009；FR:TASK-RISK-001；FR:TASK-RISK-002；FR:TASK-RISK-005；FR:TASK-RISK-006 |
| CAP-B07 | 工作量及人员容量 | 23 | FR:REQ-PLN-002；FR:REQ-PLN-004；FR:TASK-WBS-008；FR:TASK-EST-001；FR:TASK-EST-002；FR:TASK-EST-003；FR:TASK-EST-005；FR:TASK-EST-006；FR:TASK-EST-007；FR:TASK-EST-008；FR:TEAM-CAP-001；FR:TEAM-CAP-002；FR:TEAM-CAP-003；FR:TEAM-CAP-004；FR:TEAM-CAP-005；FR:TEAM-CAP-006；FR:TEAM-CAP-007；FR:TEAM-CAP-008；FR:TEAM-CAP-009；FR:TEAM-CAP-010；FR:TEAM-CAP-012；FR:OPS-EFF-002；FR:OPS-EFF-003 |
| CAP-B08 | 人员能力及培养 | 5 | FR:TEAM-SKILL-003；FR:TEAM-SKILL-004；FR:TEAM-SKILL-005；FR:TEAM-SKILL-007；FR:TEAM-SKILL-008 |
| CAP-B09 | 代码资产及增量扫描 | 25 | FR:REQ-DEV-003；FR:TASK-LIFE-008；FR:ACR-REPO-001；FR:ACR-REPO-002；FR:ACR-REPO-004；FR:ACR-REPO-005；FR:ACR-REPO-006；FR:ACR-REPO-008；FR:ACR-SCAN-001；FR:ACR-SCAN-002；FR:ACR-SCAN-003；FR:ACR-SCAN-004；FR:ACR-SCAN-005；FR:ACR-SCAN-006；FR:ACR-SCAN-007；FR:ACR-SCAN-008；FR:ACR-SCAN-009；FR:ACR-SCAN-010；FR:ACR-LINK-001；FR:ACR-LINK-002；FR:ACR-LINK-003；FR:ACR-LINK-004；FR:ACR-LINK-006；FR:ACR-LINK-007；FR:ACR-LINK-008 |
| CAP-B10 | AI审查规则及执行 | 35 | FR:ACR-CTX-001；FR:ACR-CTX-002；FR:ACR-CTX-003；FR:ACR-CTX-004；FR:ACR-CTX-007；FR:ACR-CTX-008；FR:ACR-RULE-001；FR:ACR-RULE-003；FR:ACR-RULE-004；FR:ACR-RULE-005；FR:ACR-RULE-006；FR:ACR-RULE-007；FR:ACR-RULE-010；FR:ACR-MODEL-003；FR:ACR-MODEL-004；FR:ACR-MODEL-005；FR:ACR-MODEL-007；FR:ACR-EXEC-001；FR:ACR-EXEC-002；FR:ACR-EXEC-005；FR:ACR-EXEC-007；FR:ACR-EXEC-009；FR:ACR-EXEC-010；FR:ACR-BASE-001；FR:ACR-BASE-002；FR:ACR-BASE-003；FR:ACR-BASE-004；FR:ACR-BASE-005；FR:ACR-BASE-006；FR:ACR-BASE-007；FR:ACR-BASE-008；FR:ACR-BASE-010；FR:REL-BASE-006；FR:REL-REFREEZE-007；FR:OPS-SCRIPT-007 |
| CAP-B11 | Review问题及整改 | 26 | FR:REQ-DEV-004；FR:TASK-QC-003；FR:TASK-QC-004；FR:TASK-QC-005；FR:ACR-ISSUE-001；FR:ACR-ISSUE-002；FR:ACR-ISSUE-003；FR:ACR-ISSUE-004；FR:ACR-ISSUE-005；FR:ACR-ISSUE-006；FR:ACR-ISSUE-007；FR:ACR-ISSUE-008；FR:ACR-ISSUE-009；FR:ACR-ISSUE-010；FR:ACR-FIX-001；FR:ACR-FIX-002；FR:ACR-FIX-003；FR:ACR-FIX-004；FR:ACR-FIX-005；FR:ACR-FIX-006；FR:ACR-FIX-007；FR:ACR-FIX-008；FR:ACR-FIX-009；FR:ACR-FIX-012；FR:ACR-FIX-013；FR:ACR-RPT-008 |
| CAP-B12 | 版本范围及定版 | 29 | FR:REQ-PLN-007；FR:REQ-DEL-002；FR:REQ-DEL-004；FR:REQ-CHG-005；FR:REL-CORE-001；FR:REL-CORE-002；FR:REL-CORE-005；FR:REL-CORE-006；FR:REL-SCOPE-001；FR:REL-SCOPE-002；FR:REL-SCOPE-003；FR:REL-SCOPE-007；FR:REL-PLAN-004；FR:REL-PLAN-006；FR:REL-PLAN-009；FR:REL-BASE-001；FR:REL-BASE-002；FR:REL-BASE-003；FR:REL-BASE-004；FR:REL-BASE-005；FR:REL-MAT-003；FR:REL-MAT-004；FR:REL-MAT-005；FR:REL-MAT-006；FR:REL-TEST-001；FR:REL-TEST-003；FR:REL-TEST-004；FR:REL-TEST-006；FR:REL-ITSM-007 |
| CAP-B13 | 投产执行及版本验证 | 19 | FR:REQ-DEL-003；FR:REQ-DEL-005；FR:REQ-DEL-006；FR:REL-ITSM-001；FR:REL-ITSM-002；FR:REL-ITSM-008；FR:REL-REFREEZE-001；FR:REL-REFREEZE-002；FR:REL-REFREEZE-003；FR:REL-DEPLOY-001；FR:REL-DEPLOY-002；FR:REL-DEPLOY-004；FR:REL-DEPLOY-005；FR:REL-DEPLOY-006；FR:REL-DEPLOY-007；FR:REL-DEPLOY-008；FR:REL-VERIFY-002；FR:REL-VERIFY-003；FR:REL-VERIFY-007 |
| CAP-B14 | 定版考核认定 | 4 | FR:REL-REFREEZE-008；FR:REL-ASSESS-003；FR:REL-ASSESS-004；FR:REL-ASSESS-006 |
| CAP-B15 | 生产事件及应急恢复 | 21 | FR:INC-CORE-001；FR:INC-CORE-002；FR:INC-CORE-005；FR:INC-CORE-006；FR:INC-CORE-007；FR:INC-IMPACT-001；FR:INC-IMPACT-002；FR:INC-IMPACT-003；FR:INC-IMPACT-004；FR:INC-IMPACT-005；FR:INC-IMPACT-006；FR:INC-IMPACT-007；FR:INC-RESP-001；FR:INC-RESP-002；FR:INC-RESP-003；FR:INC-RESP-004；FR:INC-RESP-005；FR:INC-RESP-006；FR:INC-RESP-007；FR:INC-RESP-008；FR:INC-RESP-010 |
| CAP-B16 | 根因问题及持续治理 | 29 | FR:REQ-MGT-006；FR:ACR-RULE-011；FR:ACR-RPT-009；FR:ACR-RPT-010；FR:REL-VERIFY-006；FR:PRB-CORE-001；FR:PRB-CORE-002；FR:PRB-CORE-003；FR:PRB-CORE-004；FR:PRB-CORE-005；FR:PRB-CORE-006；FR:PRB-CORE-007；FR:PRB-CORE-008；FR:PRB-CORE-009；FR:PRB-CORE-010；FR:PRB-FIX-001；FR:PRB-FIX-002；FR:PRB-FIX-003；FR:PRB-FIX-004；FR:PRB-FIX-005；FR:PRB-FIX-006；FR:PRB-FIX-007；FR:PRB-FIX-009；FR:PRB-RCA-003；FR:PRB-RCA-004；FR:PRB-RCA-005；FR:PRB-RCA-006；FR:PRB-RCA-007；FR:PRB-RCA-009 |
| CAP-B17 | 生产维护管理 | 38 | FR:OPS-CORE-001；FR:OPS-CORE-002；FR:OPS-CORE-003；FR:OPS-CORE-005；FR:OPS-CORE-006；FR:OPS-CORE-007；FR:OPS-CORE-009；FR:OPS-CORE-010；FR:OPS-PARAM-001；FR:OPS-PARAM-002；FR:OPS-PARAM-003；FR:OPS-PARAM-004；FR:OPS-PARAM-005；FR:OPS-PARAM-006；FR:OPS-PARAM-007；FR:OPS-PARAM-008；FR:OPS-SCRIPT-001；FR:OPS-SCRIPT-002；FR:OPS-SCRIPT-004；FR:OPS-SCRIPT-005；FR:OPS-SCRIPT-008；FR:OPS-SCRIPT-011；FR:OPS-APP-008；FR:OPS-EXEC-001；FR:OPS-EXEC-002；FR:OPS-EXEC-003；FR:OPS-EXEC-004；FR:OPS-EXEC-005；FR:OPS-EXEC-006；FR:OPS-EXEC-008；FR:OPS-EXEC-009；FR:OPS-EXEC-010；FR:OPS-EXEC-011；FR:OPS-VERIFY-002；FR:OPS-VERIFY-003；FR:OPS-VERIFY-004；FR:OPS-VERIFY-006；FR:OPS-VERIFY-007 |
| CAP-B18 | 管理关注及资源决策 | 5 | FR:WB-SYS-007；FR:WB-SYS-008；FR:WB-TEAM-006；FR:WB-MULTI-006；FR:WB-MULTI-008 |
| CAP-V01 | 个人工作视图 | 12 | FR:TASK-LIFE-010；FR:WB-PER-001；FR:WB-PER-002；FR:WB-PER-003；FR:WB-PER-004；FR:WB-PER-005；FR:WB-PER-006；FR:WB-PER-007；FR:WB-PER-008；FR:TODO-CORE-004；FR:WB-CONF-002；FR:WB-CONF-003 |
| CAP-V02 | 系统负责人工作台 | 6 | FR:REQ-MGT-001；FR:REQ-MGT-002；FR:REQ-MGT-005；FR:WB-SYS-001；FR:WB-SYS-002；FR:WB-CONF-007 |
| CAP-V03 | 团队及人力视图 | 12 | FR:TEAM-SKILL-006；FR:TEAM-CAP-011；FR:TEAM-EFF-008；FR:TEAM-EFF-009；FR:WB-SYS-006；FR:WB-TEAM-001；FR:WB-TEAM-002；FR:WB-TEAM-003；FR:WB-TEAM-004；FR:WB-TEAM-005；FR:WB-TEAM-007；FR:WB-TEAM-008 |
| CAP-V04 | 多系统综合视图 | 6 | FR:WB-MULTI-001；FR:WB-MULTI-002；FR:WB-MULTI-003；FR:WB-MULTI-004；FR:WB-MULTI-005；FR:WB-MULTI-007 |
| CAP-V05 | 研发计划及交付视图 | 8 | FR:REQ-DEV-001；FR:REQ-DEL-008；FR:REQ-MGT-004；FR:TASK-PLAN-010；FR:WB-PROG-001；FR:WB-PROG-002；FR:WB-PROG-003；FR:MET-HIST-002 |
| CAP-V06 | 质量及AI治理视图 | 6 | FR:ACR-ISSUE-011；FR:ACR-RPT-006；FR:ACR-RPT-007；FR:WB-SYS-004；FR:WB-PROG-004；FR:WB-PROG-005 |
| CAP-V07 | 定版及投产视图 | 6 | FR:REL-CORE-007；FR:REL-PLAN-010；FR:REL-VERIFY-005；FR:REL-ASSESS-007；FR:WB-SYS-003；FR:WB-PROG-006 |
| CAP-V08 | 生产稳定性视图 | 9 | FR:INC-CORE-008；FR:PRB-RCA-010；FR:OPS-EFF-004；FR:OPS-EFF-005；FR:OPS-EFF-007；FR:OPS-EFF-008；FR:WB-SYS-005；FR:WB-PROG-007；FR:WB-PROG-008 |
| CAP-N01 | 数据一致性及幂等 | 6 | NFR:NFR-CONS-001；NFR:NFR-CONS-002；NFR:NFR-CONS-003；NFR:NFR-CONS-004；NFR:NFR-CONS-005；NFR:NFR-CONS-006 |
| CAP-N02 | 可靠性及业务连续性 | 6 | NFR:NFR-REL-001；NFR:NFR-REL-002；NFR:NFR-REL-003；NFR:NFR-REL-004；NFR:NFR-REL-005；NFR:NFR-REL-006 |
| CAP-N03 | 性能及容量 | 6 | NFR:NFR-PERF-001；NFR:NFR-PERF-002；NFR:NFR-PERF-003；NFR:NFR-PERF-004；NFR:NFR-PERF-005；NFR:NFR-PERF-006 |
| CAP-N04 | 系统及AI安全 | 6 | NFR:NFR-SEC-001；NFR:NFR-SEC-002；NFR:NFR-SEC-003；NFR:NFR-SEC-004；NFR:NFR-SEC-005；NFR:NFR-SEC-006 |
| CAP-N05 | 可维护性及可观测性 | 6 | NFR:NFR-MAINT-001；NFR:NFR-MAINT-002；NFR:NFR-MAINT-003；NFR:NFR-MAINT-004；NFR:NFR-MAINT-005；NFR:NFR-MAINT-006 |
| CAP-N06 | 备份恢复及部署环境 | 6 | NFR:NFR-DEP-001；NFR:NFR-DEP-002；NFR:NFR-DEP-003；NFR:NFR-DEP-004；NFR:NFR-DEP-005；NFR:NFR-DEP-006 |
