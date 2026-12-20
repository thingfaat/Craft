import type { MockState, Requirement, SettingItem, Version, User } from './types'

const baseHistory = (at: string, actor: string, action: string, detail: string) => ({ at, actor, action, detail })

const users: User[] = [
  { id: 'u-lin', name: '林晓', role: 'BA', roleLabel: '业务分析师', title: '需求分析', initials: 'LX', systems: ['sys-a', 'sys-b'], skills: ['需求分析', '规格编写', '业务建模'], standardHours: 40, unavailableHours: 0, opsReserveHours: 0, growth: '领域建模' },
  { id: 'u-zhou', name: '周宁', role: 'PM', roleLabel: '研发负责人', title: '研发负责人 / 立项与计划审批', initials: 'ZN', systems: ['sys-a', 'sys-b'], skills: ['项目计划', '资源协调', '风险管理'], standardHours: 40, unavailableHours: 4, opsReserveHours: 0, backupOf: 'u-lin' },
  { id: 'u-chen', name: '陈工', role: 'DEV', roleLabel: '开发工程师', title: '后端开发', initials: 'CG', systems: ['sys-a'], skills: ['Java', '交易批处理', '对账'], standardHours: 40, unavailableHours: 4, opsReserveHours: 4, backupOf: 'u-tang', growth: '代码审查能力' },
  { id: 'u-tang', name: '唐工', role: 'DEV', roleLabel: '开发工程师', title: '后端开发', initials: 'TG', systems: ['sys-a', 'sys-b'], skills: ['Java', '数据校验', '接口联调'], standardHours: 40, unavailableHours: 0, opsReserveHours: 0 },
  { id: 'u-xu', name: '许工', role: 'QA', roleLabel: '测试工程师', title: '质量与测试', initials: 'XG', systems: ['sys-a', 'sys-b'], skills: ['SIT', '自动化测试', '质量门禁'], standardHours: 40, unavailableHours: 0, opsReserveHours: 0 },
  { id: 'u-shen', name: '沈岚', role: 'RM', roleLabel: '版本负责人', title: '版本与投产管理', initials: 'SL', systems: ['sys-a', 'sys-b'], skills: ['版本定版', 'ITSM', '投产验证'], standardHours: 40, unavailableHours: 0, opsReserveHours: 0 },
  { id: 'u-han', name: '韩立', role: 'OPS', roleLabel: '运维人员', title: '生产运维', initials: 'HL', systems: ['sys-a'], skills: ['事件响应', '维护脚本', '参数治理'], standardHours: 40, unavailableHours: 0, opsReserveHours: 12 },
  { id: 'u-gu', name: '顾敏', role: 'BUSINESS', roleLabel: '业务确认人', title: '业务部门确认人', initials: 'GM', systems: ['sys-a', 'sys-b'], skills: ['业务验收', '对账业务', '库存管理'], standardHours: 40, unavailableHours: 8, opsReserveHours: 0 },
  { id: 'u-fang', name: '方舟', role: 'ADMIN', roleLabel: '平台管理员', title: '平台配置与运行管理', initials: 'FZ', systems: ['sys-a', 'sys-b'], skills: ['流程配置', '质量规则', '权限治理'], standardHours: 40, unavailableHours: 0, opsReserveHours: 0 },
]

const req1: Requirement = {
  id: 'REQ-2026-001',
  title: '对账工作台筛选体验优化',
  systemId: 'sys-a',
  upstream: 'DEMO-BR-001',
  type: '体验优化',
  ownerId: 'u-lin',
  priority: '高',
  risk: '中',
  currentStage: 'analysis',
  delivery: '未计划',
  quality: '阻断',
  candidateVersions: ['V1.2.0'],
  plannedEnd: '2027-01-15',
  createdAt: '2026-12-18',
  rev: 3,
  rawMaterial: {
    name: 'DEMO-BR-001-对账工作台筛选需求.docx',
    source: '业务例会纪要（合成示例）',
    receivedAt: '2026-12-18 09:30',
    excerpt: '业务提出对账工作台需支持按库存状态与统计日期筛选，提升查询效率。具体状态取值与统计日期口径待确认。',
  },
  analysis: {
    overview: '在应用系统 A 的对账工作台新增库存状态与统计日期筛选，减少人工逐页翻查。',
    scope: '对账工作台查询条件区、结果列表过滤逻辑；不涉及对账核心计算规则。',
    rules: ['支持按库存状态多选筛选', '支持按统计日期区间筛选'],
    specs: [
      { id: 'S01', title: '库存状态筛选', text: '对账工作台支持按库存状态筛选，状态字典取值待业务确认。', sourceRef: 'DEMO-BR-001 §1', version: 1 },
      { id: 'S02', title: '统计日期筛选', text: '对账工作台支持按统计日期区间筛选，日期取值时点待业务确认。', sourceRef: 'DEMO-BR-001 §2', version: 1 },
    ],
    acs: [
      { id: 'AT01', text: '选择任一库存状态后，列表仅展示对应状态记录并显示已选条件标签。', specIds: ['S01'] },
      { id: 'AT02', text: '设置统计日期起止后，结果按统计日期倒序展示并保持筛选条件。', specIds: ['S02'] },
    ],
    questions: [
      { id: 'Q-001', text: '“库存状态”字典口径采用哪一套？是否包含“冻结中”与“待复核”？', proposer: 'AI 助手', ownerId: 'u-lin', answererId: 'u-gu', due: '2026-12-22', blocking: true, status: 'pending', sourceRef: 'DEMO-BR-001 §1' },
      { id: 'Q-002', text: '“统计日期”采用业务日终时点还是账务日切时点？', proposer: '林晓', ownerId: 'u-lin', answererId: 'u-gu', due: '2026-12-22', blocking: false, status: 'answered', answer: '采用业务日终时点（T 日 23:59:59），不使用账务日切。', sourceRef: 'DEMO-BR-001 §2' },
    ],
    reviewStatus: 'none',
  },
  project: {
    feasibility: '仅调整查询与过滤，不改动对账核心计算；技术可行。',
    estimates: '初步估算 8～12 人日',
    externalStatus: '未发起',
    materials: ['初步方案说明', '需求规格（分析版）'],
    approved: false,
    earlyPrepAllowed: false,
  },
  changes: [],
  history: [
    baseHistory('2026-12-18 09:30', '林晓', '接收需求', '导入原始材料 DEMO-BR-001，登记为 REQ-2026-001'),
    baseHistory('2026-12-19 10:15', '林晓', '完成初稿分析', '登记 S01/S02 与验收标准 AT01/AT02'),
    baseHistory('2026-12-20 10:40', 'AI 助手', '生成需求疑问', '识别 Q-001（阻断）与 Q-002；Q-002 已由业务答复待确认'),
  ],
}

const req2: Requirement = {
  id: 'REQ-2026-002',
  title: '批量续作治理',
  systemId: 'sys-a',
  upstream: 'DEMO-BR-002',
  type: '治理优化',
  ownerId: 'u-lin',
  priority: '高',
  risk: '中',
  currentStage: 'uat',
  delivery: '部分交付',
  quality: '待验证',
  candidateVersions: ['V1.2.0', 'V1.3.0'],
  plannedEnd: '2027-01-22',
  createdAt: '2026-12-05',
  rev: 5,
  rawMaterial: { name: 'DEMO-BR-002-批量续作治理方案.pdf', source: '业务需求单（合成示例）', receivedAt: '2026-12-05 14:00', excerpt: '批量续作治理拆分为两期交付：第一期接入现有续作流程，第二期补充异常续作校验。' },
  analysis: {
    overview: '治理批量续作场景下的重复提交与状态不一致问题。需求共享，按两期分别交付。',
    scope: '一期 DU01：续作任务幂等控制；二期 DU02：异常续作校验与补正。',
    rules: ['同一批次续作请求需幂等', '异常续作需记录补正原因'],
    specs: [
      { id: 'S01', title: '续作幂等控制（DU01）', text: '同一批次重复提交续作请求时返回首次处理结果，不重复入账。', sourceRef: 'DEMO-BR-002 §1', version: 2 },
      { id: 'S02', title: '异常续作校验（DU02）', text: '异常续作须校验原始状态并记录补正原因。', sourceRef: 'DEMO-BR-002 §2', version: 1 },
    ],
    acs: [
      { id: 'AT01', text: '重复提交续作请求不产生重复记录。', specIds: ['S01'] },
      { id: 'AT02', text: '异常续作未填写补正原因时禁止提交。', specIds: ['S02'] },
    ],
    questions: [
      { id: 'Q-001', text: '跨日续作是否沿用同一幂等键？', proposer: '林晓', ownerId: 'u-lin', answererId: 'u-gu', due: '2026-12-08', blocking: true, status: 'confirmed', answer: '跨日续作沿用同一幂等键，有效期 24 小时。' },
    ],
    reviewStatus: 'approved',
    reviewComment: '规格与验收标准一致，同意进入立项。',
  },
  project: { feasibility: '分两期交付，一期复用现有续作任务表。', estimates: '一期 15 人日；二期 12 人日', externalId: 'EXT-DEMO-2026-002', externalStatus: '已批准', materials: ['可行性说明', '分期方案'], approved: true, earlyPrepAllowed: false },
  plan: { objective: '一期 DU01 纳入 V1.2.0 完成投产；二期 DU02 候选 V1.3.0。', milestones: ['DU01 SIT 通过（12-18）', 'DU01 UAT 业务确认', 'DU02 排期与验证'], approved: true, originalApprovedAt: '2026-12-08' },
  design: { summary: '续作服务增加幂等校验拦截；二期增加异常校验入口与原因字段。', sections: [{ title: '幂等控制设计', content: '以批次号+业务流水号作为幂等键，命中时返回首次结果。' }, { title: '异常续作设计', content: '补充原始状态复核与补正原因必填校验，仅 DU02 适用。' }], impacts: ['续作服务', '批量任务表'], coverageChecked: true, reviewStatus: 'approved' },
  dev: {
    selfTestDone: true,
    selfTestNote: '一期幂等控制自测完成，联调通过。',
    commits: [
      { id: 'C-01', taskId: 'T-201', message: 'feat: 续作请求幂等拦截', repo: 'demo-app-a', files: ['batch/ResumeService.java'], baseline: 'B-01', at: '2026-12-11' },
      { id: 'C-02', taskId: 'T-201', message: 'test: 幂等重复提交用例', repo: 'demo-app-a', files: ['test/ResumeServiceTest.java'], baseline: 'B-01', at: '2026-12-12' },
    ],
    issues: [
      { id: 'Q-01', title: '幂等键未包含租户标识', severity: '一般', status: 'verified', commitId: 'C-01', taskId: 'T-201', file: 'src/main/java/demo/batch/ResumeService.java', line: 88, description: '不同租户同批次号可能冲突。', reason: '已补充租户标识。', history: [baseHistory('2026-12-12 10:00', 'AI Review', '发现问题', '幂等键缺少租户维度'), baseHistory('2026-12-12 15:10', '陈工', '整改完成', '幂等键加入租户标识'), baseHistory('2026-12-12 16:20', '周宁', '独立复核通过', '复核新提交 C-02，问题关闭')] },
    ],
    submitStatus: 'passed',
    integrationTested: true,
  },
  sit: {
    env: 'SIT-DEMO-01',
    cases: [
      { id: 'TC-01', title: '重复提交续作请求', type: '正常', specRef: 'S01', expected: '返回首次结果且不重复入账', actual: '符合预期', status: 'passed', executor: '许工' },
      { id: 'TC-02', title: '并发重复续作', type: '异常', specRef: 'S01', expected: '仅一次成功', actual: '符合预期', status: 'passed', executor: '许工' },
      { id: 'TC-03', title: '跨日幂等键复用', type: '边界', specRef: 'S01', expected: '24 小时内沿用同一幂等键', actual: '符合预期', status: 'passed', executor: '许工' },
    ],
    defects: [{ id: 'D-01', title: '幂等命中响应缺少原始流水号', severity: '一般', status: 'verified' }],
    reportVersion: 'SIT-RPT-V1.2.0-DU01-v1',
    passed: true,
    passedAt: '2026-12-19',
  },
  uat: {
    scenarios: [
      { id: 'UA-01', title: '业务人员重复点击批量续作', standard: 'AT01', status: 'pending' },
      { id: 'UA-02', title: '异常续作补正（DU02）', standard: 'AT02', status: 'pending' },
    ],
    confirmed: false,
  },
  prep: {
    units: [
      { id: 'DU-REQ002-01', name: 'DU01 · 续作幂等控制', versionId: 'V1.2.0', status: 'SIT通过', scope: '一期范围' },
      { id: 'DU-REQ002-02', name: 'DU02 · 异常续作校验', versionId: 'V1.3.0', status: '未验证', scope: '二期范围' },
    ],
    materials: [{ name: 'DU01 投产说明', done: true }, { name: 'DU01 验证清单', done: false }],
    scriptReviewed: true,
    ready: false,
  },
  verify: {
    results: [{ unitId: 'DU-REQ002-01', techDone: false, bizDone: false, evidence: '' }],
    closed: false,
  },
  close: { archived: false, closed: false },
  changes: [
    { id: 'CHG-001', title: '续作幂等键范围调整', reason: '补充租户隔离要求', before: '幂等键=批次号+流水号', after: '幂等键=租户+批次号+流水号', status: 'approved', submittedBy: '林晓', at: '2026-12-10' },
  ],
  history: [
    baseHistory('2026-12-05 14:00', '林晓', '接收需求', '导入 DEMO-BR-002'),
    baseHistory('2026-12-07 16:00', '周宁', '分析评审通过', '疑问关闭，规格评审通过'),
    baseHistory('2026-12-08 10:00', '周宁', '立项批准', '外部编号 EXT-DEMO-2026-002'),
    baseHistory('2026-12-08 15:00', '周宁', '计划批准', 'DU01 纳入 V1.2.0，DU02 候选 V1.3.0'),
    baseHistory('2026-12-19 17:00', '许工', 'SIT 准出', 'DU01 全部用例通过，报告 SIT-RPT-V1.2.0-DU01-v1'),
  ],
}

const req3: Requirement = {
  id: 'REQ-2026-003',
  title: '数据校验优化',
  systemId: 'sys-a',
  upstream: 'DEMO-BR-003',
  type: '功能优化',
  ownerId: 'u-lin',
  priority: '高',
  risk: '高',
  currentStage: 'dev',
  delivery: '未计划',
  quality: '阻断',
  candidateVersions: ['V1.2.0'],
  plannedEnd: '2027-01-08',
  createdAt: '2026-12-08',
  rev: 4,
  rawMaterial: { name: 'DEMO-BR-003-数据校验优化需求.md', source: '业务提出（合成示例）', receivedAt: '2026-12-08 11:00', excerpt: '在入账前增加数据校验规则，拦截字段缺失与金额为负的异常数据。' },
  analysis: {
    overview: '在数据校验环节增加必填与金额范围校验，提前拦截异常数据。',
    scope: '数据校验服务、校验结果提示；不改动入账核心逻辑。',
    rules: ['关键字段缺失时阻断入账', '金额为负时阻断并提示'],
    specs: [
      { id: 'S01', title: '字段缺失校验', text: '关键字段为空时返回校验失败并定位到字段。', sourceRef: 'DEMO-BR-003 §1', version: 1 },
      { id: 'S02', title: '金额范围校验', text: '金额小于 0 时阻断入账。', sourceRef: 'DEMO-BR-003 §2', version: 1 },
    ],
    acs: [
      { id: 'AT01', text: '关键字段缺失时校验失败且不进入入账。', specIds: ['S01'] },
      { id: 'AT02', text: '金额为负时校验失败并提示具体字段。', specIds: ['S02'] },
    ],
    questions: [{ id: 'Q-001', text: '金额为 0 是否允许通过？', proposer: '林晓', ownerId: 'u-lin', answererId: 'u-gu', due: '2026-12-10', blocking: true, status: 'confirmed', answer: '金额为 0 允许通过，负数阻断。' }],
    reviewStatus: 'approved',
    reviewComment: '评审通过。',
  },
  project: { feasibility: '校验逻辑独立可插拔，风险可控。', estimates: '10 人日', externalId: 'EXT-DEMO-2026-003', externalStatus: '已批准', materials: ['可行性说明'], approved: true, earlyPrepAllowed: false },
  plan: { objective: '在 V1.2.0 窗口前完成开发、测试与投产准备。', milestones: ['开发完成（12-22）', '提测（12-23）', 'SIT（12-24）'], approved: true, originalApprovedAt: '2026-12-10' },
  design: { summary: '校验服务新增字段缺失与金额范围校验链，校验失败返回结构化错误。', sections: [{ title: '校验链设计', content: '校验链按配置顺序执行，任一失败即终止并返回字段级错误。' }, { title: '异常场景', content: '空值、负数、非数字格式均返回校验失败。' }], impacts: ['校验服务', '入账前校验接口'], coverageChecked: true, reviewStatus: 'approved' },
  dev: {
    selfTestDone: true,
    selfTestNote: '字段缺失与负数场景自测通过；联调待 Review 问题整改后完成。',
    commits: [
      { id: 'C-01', taskId: 'T-301', message: 'feat: 新增字段缺失校验', repo: 'demo-app-a', files: ['validate/FieldValidator.java'], baseline: 'B-01', at: '2026-12-16' },
      { id: 'C-02', taskId: 'T-301', message: 'feat: 新增金额范围校验', repo: 'demo-app-a', files: ['validate/AmountValidator.java'], baseline: 'B-02', at: '2026-12-18' },
      { id: 'C-03', taskId: 'T-301', message: 'refactor: 校验链异常聚合', repo: 'demo-app-a', files: ['validate/ValidationChain.java'], baseline: 'B-03', at: '2026-12-19' },
    ],
    issues: [
      {
        id: 'Q-01',
        title: '校验链异常被吞导致失败未阻断入账',
        severity: '严重',
        status: 'open',
        commitId: 'C-03',
        taskId: 'T-301',
        file: 'src/main/java/demo/validate/ValidationChain.java',
        line: 142,
        description: 'catch 块仅记录日志未重新抛出，校验失败后流程继续进入入账。',
        aiSuggestion: '在 catch 块中包装为 ValidationException 抛出，并补充对应单测。',
        history: [baseHistory('2026-12-19 16:30', 'AI Review', '发现问题', 'Commit C-03 校验异常被吞'), baseHistory('2026-12-19 17:00', 'AI Review', '复核建议', '建议抛出 ValidationException 并补测试')],
      },
    ],
    submitStatus: 'blocked',
    integrationTested: false,
  },
  sit: {
    env: 'SIT-DEMO-01',
    cases: [
      { id: 'TC-01', title: '必填字段缺失阻断入账', type: '异常', specRef: 'S01', expected: '返回字段级校验失败，不入账', status: 'pending' },
      { id: 'TC-02', title: '金额为负阻断入账', type: '异常', specRef: 'S02', expected: '返回校验失败', status: 'pending' },
      { id: 'TC-03', title: '金额为 0 允许通过', type: '边界', specRef: 'S02', expected: '校验通过', status: 'pending' },
    ],
    defects: [],
    passed: false,
  },
  prep: {
    units: [{ id: 'DU-REQ003-01', name: 'DU01 · 数据校验优化', versionId: 'V1.2.0', status: '未验证', scope: '默认交付单元' }],
    materials: [{ name: '投产说明', done: false }],
    scriptReviewed: false,
    ready: false,
  },
  verify: { results: [{ unitId: 'DU-REQ003-01', techDone: false, bizDone: false, evidence: '' }], closed: false },
  close: { archived: false, closed: false },
  changes: [],
  history: [
    baseHistory('2026-12-08 11:00', '林晓', '接收需求', '导入 DEMO-BR-003'),
    baseHistory('2026-12-10 15:00', '周宁', '计划批准', '纳入候选版本 V1.2.0'),
    baseHistory('2026-12-16 10:00', '周宁', '设计评审通过', '设计基线 D-01'),
    baseHistory('2026-12-19 17:00', 'AI Review', '提测阻断', 'Review 问题 Q-01 严重未整改，Commit C-03 未通过当前审查'),
  ],
}

// REQ-001 预置交付单元，便于进入投产准备阶段后直接关联 V1.2.0
req1.prep = {
  units: [{ id: 'DU-REQ001-01', name: 'DU01 · 对账工作台筛选优化', versionId: 'V1.2.0', status: '未验证', scope: '默认交付单元' }],
  materials: [{ name: '投产说明', done: false }],
  scriptReviewed: false,
  ready: false,
}
req1.sit = { env: 'SIT-DEMO-01', cases: [], defects: [], passed: false }
req1.uat = { scenarios: [], confirmed: false }
req1.verify = { results: [{ unitId: 'DU-REQ001-01', techDone: false, bizDone: false, evidence: '' }], closed: false }
req1.close = { archived: false, closed: false }

const versions: Version[] = [
  {
    id: 'V1.2.0',
    name: 'V1.2.0',
    systemId: 'sys-a',
    window: '2026-12-25',
    method: '正常',
    ownerId: 'u-shen',
    status: '未就绪',
    candidateReqIds: ['REQ-2026-001', 'REQ-2026-002', 'REQ-2026-003'],
    candidateUnitIds: ['DU-REQ002-01', 'DU-REQ001-01', 'DU-REQ003-01'],
    formalReqIds: ['REQ-2026-002'],
    formalUnitIds: ['DU-REQ002-01'],
    scopeLocked: false,
    materialVersion: 'v1.0',
    materialReviewed: true,
    materialApproved: false,
    testApproved: false,
    itsm: { ticket: 'ITSM-DEMO-1024', status: '待正式批准', source: '模拟 ITSM 入口' },
    nodes: [
      { key: 'plan', label: '计划与范围', date: '2026-12-21', status: 'in_progress', ownerId: 'u-shen', note: '候选需求与发布单元待确认正式范围' },
      { key: 'prep', label: '交付准备', date: '2026-12-22', status: 'in_progress', ownerId: 'u-lin', note: 'DU01 投产材料待补齐验证清单' },
      { key: 'program', label: '程序定版', date: '2026-12-23', status: 'pending', ownerId: 'u-zhou', note: '周一程序定版前需完成当前基线审查' },
      { key: 'material', label: '材料定版', date: '2026-12-23', status: 'pending', ownerId: 'u-shen', note: '材料 v1.0 已独立复核，待定版批准' },
      { key: 'test', label: '测试定版', date: '2026-12-24', status: 'pending', ownerId: 'u-xu', note: '需 SIT/UAT 实际结果与测试报告' },
      { key: 'itsm', label: 'ITSM 与就绪', date: '2026-12-24', status: 'pending', ownerId: 'u-shen', note: 'ITSM-DEMO-1024 待正式批准' },
      { key: 'reversion', label: '重定版', date: '按需', status: 'pending', ownerId: 'u-shen', note: '定版后变更需申请重定版' },
      { key: 'execute', label: '投产执行', date: '2026-12-25', status: 'pending', ownerId: 'u-han', note: '正式授权后登记模拟执行记录' },
      { key: 'verify', label: '投产验证', date: '2026-12-26', status: 'pending', ownerId: 'u-shen', note: '独立技术/业务验证' },
      { key: 'close', label: '版本关闭', date: '2026-12-29', status: 'pending', ownerId: 'u-shen', note: '全部交付单元验证后关闭' },
    ],
    history: [
      baseHistory('2026-12-15 10:00', '沈岚', '创建候选版本', 'V1.2.0 计划窗口 2026-12-25（正常）'),
      baseHistory('2026-12-18 14:00', '沈岚', '登记 ITSM 时间申请', 'ITSM-DEMO-1024 待正式批准'),
    ],
  },
  {
    id: 'V1.3.0',
    name: 'V1.3.0',
    systemId: 'sys-a',
    window: '2027-01-08',
    method: '正常',
    ownerId: 'u-shen',
    status: '计划中',
    candidateReqIds: ['REQ-2026-002'],
    candidateUnitIds: ['DU-REQ002-02'],
    formalReqIds: [],
    formalUnitIds: [],
    scopeLocked: false,
    materialVersion: 'v0.1',
    materialReviewed: false,
    materialApproved: false,
    testApproved: false,
    itsm: { ticket: '', status: '未申请' },
    nodes: [
      { key: 'plan', label: '计划与范围', date: '2027-01-04', status: 'in_progress', ownerId: 'u-shen', note: 'DU02 候选计划，资源紧张' },
      { key: 'prep', label: '交付准备', date: '2027-01-05', status: 'pending', ownerId: 'u-lin', note: '待 DU02 验证结果' },
      { key: 'program', label: '程序定版', date: '2027-01-06', status: 'pending', ownerId: 'u-zhou', note: '待排期' },
      { key: 'material', label: '材料定版', date: '2027-01-06', status: 'pending', ownerId: 'u-shen', note: '待材料' },
      { key: 'test', label: '测试定版', date: '2027-01-07', status: 'pending', ownerId: 'u-xu', note: '待测试' },
      { key: 'itsm', label: 'ITSM 与就绪', date: '2027-01-07', status: 'pending', ownerId: 'u-shen', note: '未申请' },
      { key: 'reversion', label: '重定版', date: '按需', status: 'pending', ownerId: 'u-shen', note: '按需' },
      { key: 'execute', label: '投产执行', date: '2027-01-08', status: 'pending', ownerId: 'u-han', note: '未到窗口' },
      { key: 'verify', label: '投产验证', date: '2027-01-09', status: 'pending', ownerId: 'u-shen', note: '未到窗口' },
      { key: 'close', label: '版本关闭', date: '2027-01-12', status: 'pending', ownerId: 'u-shen', note: '未到窗口' },
    ],
    history: [baseHistory('2026-12-18 16:00', '沈岚', '创建候选计划', 'V1.3.0 候选计划，DU02 待验证')],
  },
]

const state: MockState = {
  schema: 5,
  actorId: 'u-lin',
  space: 'team',
  systemFocus: 'sys-a',
  users,
  systems: [
    { id: 'sys-a', name: '应用系统 A', code: 'DEMO-A', ownerId: 'u-zhou', description: '合成交易与对账应用系统（模拟）' },
    { id: 'sys-b', name: '应用系统 B', code: 'DEMO-B', ownerId: 'u-zhou', description: '合成数据服务应用系统（模拟）' },
  ],
  requirements: [req1, req2, req3],
  tasks: [
    { id: 'T-301', requirementId: 'REQ-2026-003', title: '数据校验链开发与自测', stage: 'dev', ownerId: 'u-chen', collaborators: ['u-tang'], estimateH: 24, actualH: 20, start: '2026-12-21', end: '2026-12-23', status: '进行中', progress: 80, deps: ['T-302'], leaf: true, versionId: 'V1.2.0', week: '2026-12-21', deliverable: '校验链代码与自测记录', acceptance: '自测通过、Review 问题清零', source: 'REQ-2026-003 / 开发阶段' },
    { id: 'T-302', requirementId: 'REQ-2026-003', title: '校验结果接口联调', stage: 'dev', ownerId: 'u-tang', collaborators: [], estimateH: 8, actualH: 0, start: '2026-12-21', end: '2026-12-22', status: '阻塞', progress: 0, deps: ['T-301'], leaf: true, versionId: 'V1.2.0', week: '2026-12-21', deliverable: '联调记录', acceptance: '字段级错误返回联调通过', source: 'REQ-2026-003 / 开发阶段' },
    { id: 'T-201', requirementId: 'REQ-2026-002', title: 'DU01 续作幂等整改与验证', stage: 'sit', ownerId: 'u-chen', collaborators: ['u-xu'], estimateH: 8, actualH: 6, start: '2026-12-21', end: '2026-12-23', status: '进行中', progress: 70, deps: [], leaf: true, versionId: 'V1.2.0', week: '2026-12-21', deliverable: '缺陷修复与回归记录', acceptance: 'SIT 缺陷关闭', source: 'REQ-2026-002 / SIT 阶段' },
    { id: 'T-202', requirementId: 'REQ-2026-001', title: '对账工作台筛选方案预研', stage: 'analysis', ownerId: 'u-lin', collaborators: ['u-gu'], estimateH: 8, actualH: 3, start: '2026-12-18', end: '2026-12-22', status: '进行中', progress: 40, deps: [], leaf: true, week: '2026-12-21', deliverable: '筛选口径确认记录', acceptance: '疑问关闭', source: 'REQ-2026-001 / 分析阶段' },
  ],
  versions,
  gates: [
    { id: 'G-001', objectType: 'requirement', objectId: 'REQ-2026-001', stage: '分析', rule: '分析疑问关闭与评审', compute: 'req-analysis', status: '阻断', basis: 'REQ-2026-001 rev3', evidence: 'Q-001 待业务答复；Q-002 已答复待确认', ownerId: 'u-lin', due: '2026-12-22', reason: '阻断疑问未关闭且分析评审未通过', blocking: true, waivable: false, history: [] },
    { id: 'G-002', objectType: 'requirement', objectId: 'REQ-2026-003', stage: '开发', rule: '提测门禁：当前基线 Review 与整改', compute: 'req-dev', status: '阻断', basis: 'Commit C-03 / B-03', evidence: 'Review 问题 Q-01（严重）未整改；联调未完成', ownerId: 'u-chen', due: '2026-12-22', reason: '当前审查存在未关闭的阻断问题', blocking: true, waivable: false, history: [] },
    { id: 'G-003', objectType: 'requirement', objectId: 'REQ-2026-002', stage: 'SIT', rule: 'SIT 准出', compute: 'req-sit', status: '通过', basis: 'DU01 / SIT-RPT-V1.2.0-DU01-v1', evidence: '3 条用例通过，缺陷 D-01 已验证', ownerId: 'u-xu', due: '2026-12-19', reason: '', blocking: true, waivable: false, history: [] },
    { id: 'G-004', objectType: 'requirement', objectId: 'REQ-2026-002', stage: 'UAT', rule: 'UAT 业务验收（DU01）', compute: 'req-uat', status: '待检查', basis: 'DU01 范围', evidence: 'UA-01 待业务确认人确认', ownerId: 'u-gu', due: '2026-12-23', reason: '必要 UAT 未确认', blocking: true, waivable: false, history: [] },
    { id: 'G-005', objectType: 'version', objectId: 'V1.2.0', stage: '程序定版', rule: '程序定版门禁：范围基线、当前 Review 与批准', compute: 'version-program', status: '阻断', basis: '范围未锁定', evidence: '范围含未整改 Review 问题；程序未定版', ownerId: 'u-zhou', due: '2026-12-23', reason: '程序定版条件未满足', blocking: true, waivable: false, history: [] },
    { id: 'G-006', objectType: 'version', objectId: 'V1.2.0', stage: '测试定版', rule: '测试定版门禁：SIT/UAT 实际结果与报告', compute: 'version-test', status: '阻断', basis: 'V1.2.0 范围', evidence: 'DU01 UAT 未确认；范围未锁定', ownerId: 'u-xu', due: '2026-12-24', reason: '必要测试验收缺失', blocking: true, waivable: false, history: [] },
    { id: 'G-007', objectType: 'version', objectId: 'V1.2.0', stage: 'ITSM 与就绪', rule: 'ITSM 正式授权与当前基线核验', compute: 'version-itsm', status: '待检查', basis: 'ITSM-DEMO-1024', evidence: '外部流程待正式批准，未形成授权', ownerId: 'u-shen', due: '2026-12-24', reason: '缺少正式授权', blocking: true, waivable: false, history: [] },
    { id: 'G-008', objectType: 'maintenance', objectId: 'OPS-001', stage: '脚本复核', rule: '维护脚本独立复核', compute: 'maintenance-review', status: '通过', basis: 'OPS-001 脚本 v1.2', evidence: '独立复核人韩立，复核记录 R-001', ownerId: 'u-han', due: '2026-12-21', reason: '', blocking: true, waivable: false, history: [] },
  ],
  aiTasks: [
    {
      id: 'AI-2026-001', type: 'question-detect', title: '识别需求疑问', targetType: 'requirement', targetId: 'REQ-2026-001', stageLabel: '分析', inputVersion: 'rev2', status: 'completed', createdAt: '2026-12-20 10:40', actorName: '林晓', materials: ['DEMO-BR-001（原始材料）', '规格草稿 rev2'],
      decision: 'adopted',
      outputs: [
        { id: 'OUT-1', title: '库存状态字典口径未明确', detail: '原文未说明采用哪套状态字典，是否包含“冻结中”“待复核”存在歧义。', sources: ['DEMO-BR-001 §1'], facts: ['原文：按库存状态筛选'], assumptions: ['状态字典为业务主数据'], gaps: ['未指定字典版本'], actionable: 'question', adopted: true, payload: { blocking: true, question: '“库存状态”字典口径采用哪一套？是否包含“冻结中”与“待复核”？' } },
        { id: 'OUT-2', title: '统计日期取值时点未明确', detail: '未说明采用业务日终时点还是账务日切时点。', sources: ['DEMO-BR-001 §2'], facts: ['原文：按统计日期筛选'], assumptions: [], gaps: ['未指定时点口径'], actionable: 'question', adopted: true, payload: { blocking: false, question: '“统计日期”采用业务日终时点还是账务日切时点？' } },
      ],
    },
    {
      id: 'AI-2026-002', type: 'test-cases', title: '生成 SIT 测试用例候选', targetType: 'requirement', targetId: 'REQ-2026-002', stageLabel: 'SIT', inputVersion: 'rev5', status: 'completed', createdAt: '2026-12-20 11:05', actorName: '许工', materials: ['规格 S01', '验收标准 AT01', '设计基线 D-02'],
      decision: 'pending',
      outputs: [
        { id: 'OUT-1', title: '并发重复续作请求', detail: '同一批次并发两次续作请求，仅一次成功入账，另一次返回首次结果。', sources: ['S01', 'AT01'], facts: ['幂等控制为一期范围'], assumptions: ['并发窗口在幂等键有效期内'], gaps: [], actionable: 'testcase', payload: { type: '异常', specRef: 'S01', expected: '仅一次成功，另一次返回首次处理结果' } },
        { id: 'OUT-2', title: '服务重启后幂等键仍有效', detail: '在 24 小时有效期内重启续作服务，重复请求仍命中幂等。', sources: ['S01'], facts: ['幂等键有效期 24 小时'], assumptions: ['幂等键已持久化'], gaps: ['持久化实现需设计确认'], actionable: 'testcase', payload: { type: '边界', specRef: 'S01', expected: '重启后重复请求返回首次处理结果' } },
      ],
    },
    {
      id: 'AI-2026-003', type: 'design-coverage', title: '设计覆盖与一致性检查', targetType: 'requirement', targetId: 'REQ-2026-003', stageLabel: '设计', inputVersion: 'rev4', status: 'completed', createdAt: '2026-12-20 09:20', actorName: '周宁', materials: ['规格 S01/S02', '设计文档 D-01'],
      decision: 'rejected', rejectReason: '影响面推断缺少接口字段依据，本次不采纳，由设计负责人线下补充后重新执行。',
      outputs: [
        { id: 'OUT-1', title: 'S02 金额为 0 的分支未在设计章节显式描述', detail: '规格约定金额为 0 允许通过，设计仅描述负数阻断，建议补充边界分支说明。', sources: ['S02', 'AT02', '设计章节“校验链设计”'], facts: ['设计覆盖正常与负数场景'], assumptions: [], gaps: ['金额为 0 边界未见设计描述'], actionable: 'advice' },
      ],
    },
    {
      id: 'AI-2026-004', type: 'version-readiness', title: '分析版本就绪风险', targetType: 'version', targetId: 'V1.2.0', stageLabel: 'ITSM 与就绪', inputVersion: 'v-baseline-1', status: 'completed', createdAt: '2026-12-20 11:30', actorName: '沈岚', materials: ['版本范围', '当前门禁 G-005/G-006/G-007'],
      decision: 'pending',
      outputs: [
        { id: 'OUT-1', title: 'V1.2.0 尚不具备投产条件', detail: '程序定版受 REQ-2026-003 的 Review 问题 Q-01 阻断；测试定版缺少 DU01 的 UAT 业务确认；ITSM 仍待正式批准。', sources: ['G-005', 'G-006', 'G-007'], facts: ['范围未锁定', 'Q-01 未关闭'], assumptions: [], gaps: ['UAT 业务确认证据缺失', 'ITSM 正式授权编号未生成'], actionable: 'advice' },
      ],
    },
    {
      id: 'AI-2026-005', type: 'code-review', title: 'Review 问题 Q-01 复核候选', targetType: 'code', targetId: 'REQ-2026-003', stageLabel: '开发', inputVersion: 'commit-C-03', status: 'completed', createdAt: '2026-12-20 11:45', actorName: '陈工', materials: ['Commit C-03 差异', '专业规则 CR-JAVA-001'],
      decision: 'pending',
      outputs: [
        { id: 'OUT-1', title: '修复建议：重新抛出校验异常', detail: '在 ValidationChain.java 第 142 行 catch 块中包装并抛出 ValidationException，避免异常被吞后继续入账；同时补充单测覆盖。', sources: ['C-03 ValidationChain.java:142', 'CR-JAVA-001'], facts: ['catch 块仅记录日志'], assumptions: ['调用方按异常中断入账'], gaps: ['需人工复核调用链'], actionable: 'review-suggestion' },
      ],
    },
    {
      id: 'AI-2026-006', type: 'retro', title: '复盘行动候选', targetType: 'production', targetId: 'PRB-001', stageLabel: '复盘与改进', inputVersion: 'incident-INC-001', status: 'completed', createdAt: '2026-12-20 12:10', actorName: '韩立', materials: ['INC-001 时间线', 'PRB-001 根因记录'],
      decision: 'pending',
      outputs: [
        { id: 'OUT-1', title: '新增检查规则候选：批处理异常必须中断并告警', detail: '将异常被吞导致批量中断的场景纳入上线前检查项。', sources: ['PRB-001 根因假设 H1'], facts: ['事件表现为批量中断'], assumptions: ['根因确认后生效'], gaps: ['根因尚未最终确认'], actionable: 'advice' },
        { id: 'OUT-2', title: '新增 Review 规则候选：catch 块禁止静默吞异常', detail: '作为专业代码规则候选，需独立验证与批准后发布。', sources: ['INC-001 时间线'], facts: [], assumptions: [], gaps: ['需规则负责人审核'], actionable: 'advice' },
      ],
    },
  ],
  approvals: [
    { id: 'AP-001', title: '版本范围纳入审批：REQ-2026-003 → V1.2.0', objectType: 'version', objectId: 'V1.2.0', objectLabel: 'V1.2.0 计划与范围', requiredRole: 'RM', status: 'pending', requestedBy: '沈岚', requestedAt: '2026-12-20 09:50', detail: '申请将 REQ-2026-003 的默认交付单元 DU-REQ003-01 加入正式范围；需核验当前门禁与基线。', onApprove: 'scope:V1.2.0:DU-REQ003-01:REQ-2026-003' },
    { id: 'AP-002', title: 'OPS-001 正式维护授权', objectType: 'maintenance', objectId: 'OPS-001', objectLabel: 'OPS-001 生产维护', requiredRole: 'RM', status: 'pending', requestedBy: '韩立', requestedAt: '2026-12-20 10:20', detail: '脚本 v1.2 已独立复核，申请正式授权在窗口内执行参数临时调整。', onApprove: 'maintenance-auth:OPS-001' },
  ],
  notifications: [
    { id: 'N-001', title: 'Q-001 阻断疑问待业务答复', body: 'REQ-2026-001 分析阶段存在阻断疑问，未关闭前不可进入立项。', objectType: 'requirement', objectId: 'REQ-2026-001', at: '2026-12-20 10:45', read: false, tone: 'warning' },
    { id: 'N-002', title: 'AI 任务完成：版本就绪风险分析', body: 'V1.2.0 就绪风险分析已生成，等待人工查看与处置。', objectType: 'version', objectId: 'V1.2.0', at: '2026-12-20 11:31', read: false, tone: 'info' },
    { id: 'N-003', title: 'Review 问题 Q-01 阻断提测', body: 'REQ-2026-003 当前基线存在严重问题未整改，提测被阻断。', objectType: 'requirement', objectId: 'REQ-2026-003', at: '2026-12-19 17:05', read: false, tone: 'warning' },
    { id: 'N-004', title: 'SIT 准出通过：REQ-2026-002 DU01', body: 'DU01 用例全部通过，报告版本 SIT-RPT-V1.2.0-DU01-v1。', objectType: 'requirement', objectId: 'REQ-2026-002', at: '2026-12-19 17:02', read: true, tone: 'success' },
  ],
  incidents: [
    { id: 'INC-001', title: '应用系统 A 批量中断事件（合成示例）', systemId: 'sys-a', service: '批量任务服务', source: '监控告警（模拟）', occurredAt: '2026-12-18 02:10', foundAt: '2026-12-18 02:12', level: '严重', impact: '02:10–03:05 批量入账任务中断，约 120 笔合成批次积压', potentialImpact: '若持续至日切可能影响当日对账（未发生）', ownerId: 'u-han', status: '已恢复', timeline: [baseHistory('2026-12-18 02:12', '监控', '发现告警', '批量任务连续失败 5 次'), baseHistory('2026-12-18 02:25', '韩立', '响应升级', '启动应急响应'), baseHistory('2026-12-18 02:50', '韩立', '应急维护', '执行 OPS-001 参数临时调整'), baseHistory('2026-12-18 03:05', '韩立', '全部恢复', '积压批次重新处理完成')], recoveryEvidence: '积压批次补跑成功记录（合成）', relatedProblemIds: ['PRB-001'] },
  ],
  problems: [
    { id: 'PRB-001', title: '批量中断根因调查', incidentIds: ['INC-001'], rootCauseStatus: '假设待确认', hypotheses: [{ text: 'H1：批处理校验异常被吞，错误数据继续流转导致批量失败', counter: '需确认事发时运行版本是否包含该段异常处理代码', confirmed: false }, { text: 'H2：数据库连接池耗尽导致批量任务中断', counter: '事发时段监控未显示连接池耗尽', confirmed: false }], suspectedVersion: 'V1.1.9', fixVersionId: 'V1.3.0', effectVerified: false, ownerId: 'u-zhou', due: '2026-12-23', status: '根因假设待确认', history: [baseHistory('2026-12-18 04:00', '韩立', '创建生产问题', '关联 INC-001'), baseHistory('2026-12-19 10:00', '周宁', '登记根因假设', 'H1/H2 待证据确认')] },
  ],
  maintenances: [
    { id: 'OPS-001', title: '批量任务并发参数临时调整（合成）', applicantId: 'u-han', scope: '应用系统 A / 批量任务服务 / 并发线程数', type: '应急维护', reason: '应对 INC-001 批量积压，临时调整并发参数加快补跑', risk: '高', window: '2026-12-21 02:00–04:00', scriptVersion: 'v1.2', script: '-- 合成示例脚本，不可执行\nUPDATE demo_param SET value = :target WHERE key = \'batch.worker.threads\';\n-- 验证：查询生效值并核对批量吞吐', reviewValid: true, reviewedBy: 'u-shen', itSM: 'ITSM-DEMO-1025', authStatus: '待授权', execution: { status: '未执行', note: '' }, verification: { tech: false, biz: false, data: false, note: '' }, parameters: [{ name: 'batch.worker.threads', before: '4', target: '8', expiry: '2026-12-22 04:00 自动恢复' }], history: [baseHistory('2026-12-18 02:30', '韩立', '创建维护申请', '应急维护 OPS-001'), baseHistory('2026-12-18 02:40', '沈岚', '完成脚本 v1.2 独立复核', '复核通过，记录 R-001（申请人与复核人分离）')] },
  ],
  retros: [
    { id: 'RT-001', title: 'INC-001 批量中断复盘', incidentIds: ['INC-001'], problemIds: ['PRB-001'], confirmedRootCause: '待 PRB-001 根因确认后固化', processGaps: ['异常场景检查项不足', '上线前对 catch 块静默处理缺少专项 Review 规则'], actions: [{ id: 'ACT-001', category: '检查规则', title: '候选：批处理异常必须中断并告警', ownerId: 'u-xu', due: '2026-12-30', status: '草稿' }, { id: 'ACT-002', category: 'Review规则', title: '候选：禁止 catch 块静默吞异常', ownerId: 'u-zhou', due: '2026-12-30', status: '草稿' }], status: '草稿', effect: '待行动发布后跟踪复发情况' },
  ],
  codeRules: [
    { id: 'CR-JAVA-001', name: '异常处理规范', scope: 'Java / 全部仓库', version: 'v1.3', severity: '严重', status: '已发布', description: '捕获异常后不得静默吞掉；须记录并重新抛出或显式处理。' },
    { id: 'CR-JAVA-002', name: '事务边界检查', scope: 'Java / 交易类仓库', version: 'v1.1', severity: '一般', status: '已发布', description: '事务方法内不得调用远程接口。' },
    { id: 'CR-SQL-001', name: '脚本变更独立复核', scope: 'SQL / 生产维护', version: 'v2.0', severity: '严重', status: '已发布', description: '生产维护脚本须记录版本并完成独立复核。' },
    { id: 'CR-CAND-001', name: '幂等键完整性检查（候选）', scope: 'Java / 批处理', version: 'v0.1', severity: '一般', status: '候选验证', description: '来自 INC-001 复盘候选，尚未批准发布。' },
  ],
  codeRepos: [
    { id: 'repo-a', name: 'demo-app-a', systemId: 'sys-a', branch: 'release/1.2', coverage: '部分', lastScan: '2026-12-20 09:00' },
    { id: 'repo-a2', name: 'demo-app-a-web', systemId: 'sys-a', branch: 'main', coverage: '完整', lastScan: '2026-12-20 08:40' },
    { id: 'repo-b', name: 'demo-app-b', systemId: 'sys-b', branch: 'main', coverage: '未审', lastScan: '—' },
  ],
  reviewTasks: [
    { id: 'RV-001', layer: 'Commit', target: 'C-03 refactor: 校验链异常聚合', targetId: 'REQ-2026-003', ruleVersion: 'CR-JAVA-001 v1.3', baseline: 'B-03', status: '已阻断', issues: 1, attempt: 1, at: '2026-12-19 16:30' },
    { id: 'RV-002', layer: 'Task', target: 'T-301 数据校验链开发与自测', targetId: 'REQ-2026-003', ruleVersion: 'CR-JAVA-001 v1.3', baseline: 'B-03', status: '部分覆盖', issues: 1, attempt: 1, at: '2026-12-19 16:35' },
    { id: 'RV-003', layer: 'Requirement', target: 'REQ-2026-003 数据校验优化', targetId: 'REQ-2026-003', ruleVersion: 'CR-JAVA-001 v1.3', baseline: 'B-03', status: '已阻断', issues: 1, attempt: 2, at: '2026-12-20 09:10' },
    { id: 'RV-004', layer: 'Version', target: 'V1.2.0 版本级 Review', targetId: 'V1.2.0', ruleVersion: 'v1.3', baseline: '未形成', status: '待执行', issues: 0, attempt: 0, at: '—' },
  ],
  reports: [
    { id: 'RPT-001', title: '研发一组周报（第 51 周）', template: '周报', scope: '研发一组 / 应用系统 A', period: '2026-12-14 ~ 2026-12-20', version: 'v1.0', snapshot: 'SNAP-2026-12-20-0900', ownerId: 'u-zhou', status: '已发布', publishedAt: '2026-12-20 09:30', summary: 'REQ-002 DU01 通过 SIT；REQ-003 提测受阻；V1.2.0 未就绪。' },
    { id: 'RPT-002', title: 'V1.2.0 投产准备专项报告', template: '专项', scope: 'V1.2.0 / 应用系统 A', period: '2026-12-20', version: 'v0.2', snapshot: 'SNAP-2026-12-20-1000', ownerId: 'u-shen', status: '草稿', summary: 'AI 摘要候选已生成，待人工补充。' },
  ],
  settings: [
    { id: 'SET-01', section: 'org', name: '研发一组', code: 'TEAM-RD-01', ownerId: 'u-zhou', version: 'v1.0', status: '启用', updatedAt: '2026-12-15', note: '团队与应用系统 A/B 归属及共享资源' },
    { id: 'SET-02', section: 'org', name: '应用系统 A', code: 'DEMO-A', ownerId: 'u-zhou', version: 'v1.2', status: '启用', updatedAt: '2026-12-16', note: '稳定系统档案，含模块、环境与外围依赖' },
    { id: 'SET-03', section: 'permission', name: '版本负责人角色', code: 'ROLE-RM', ownerId: 'u-fang', version: 'v1.4', status: '启用', updatedAt: '2026-12-14', note: '功能、对象、范围与动态条件；管理员不自动拥有业务角色' },
    { id: 'SET-04', section: 'permission', name: '职责分离规则 SoD-01', code: 'SOD-01', ownerId: 'u-fang', version: 'v1.1', status: '启用', updatedAt: '2026-12-12', note: '代码提交人不得独立批准同一变更的 Review 结论' },
    { id: 'SET-05', section: 'workflow', name: '需求分析评审流程', code: 'WF-REQ-ANALYSIS', ownerId: 'u-fang', version: 'v2.0', status: '启用', updatedAt: '2026-12-18', note: '阶段：提交评审 → 研发负责人审批 → 进入立项' },
    { id: 'SET-06', section: 'workflow', name: '版本投产流程', code: 'WF-VERSION-RELEASE', ownerId: 'u-fang', version: 'v1.3', status: '待审核', updatedAt: '2026-12-19', note: '程序/材料/测试定版 + ITSM 授权 + 执行验证' },
    { id: 'SET-07', section: 'quality-rules', name: '提测门禁规则', code: 'GATE-DEV-01', ownerId: 'u-xu', version: 'v1.5', status: '启用', updatedAt: '2026-12-17', note: '当前基线 Review 无严重问题、自测与联调完成' },
    { id: 'SET-08', section: 'quality-rules', name: '需求分析疑问门禁', code: 'GATE-REQ-01', ownerId: 'u-xu', version: 'v1.2', status: '启用', updatedAt: '2026-12-16', note: '阻断疑问确认关闭且分析评审通过' },
    { id: 'SET-09', section: 'base-config', name: '库存状态字典（合成）', code: 'DICT-INV-STATUS', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-10', note: '取值待业务确认：正常/冻结中/待复核' },
    { id: 'SET-10', section: 'base-config', name: '工作日历 2026', code: 'CAL-2026', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-01', note: '周一至周五 8h/日，工量单位人时' },
    { id: 'SET-11', section: 'ai-knowledge', name: '需求疑问识别场景', code: 'AI-Q-DETECT', ownerId: 'u-fang', version: 'v1.1', status: '启用', updatedAt: '2026-12-18', note: '对象：需求；阶段：接收/分析；输出：疑问候选' },
    { id: 'SET-12', section: 'ai-knowledge', name: '工程知识：异常处理规范', code: 'KB-EXC-01', ownerId: 'u-zhou', version: 'v1.0', status: '启用', updatedAt: '2026-12-12', note: '适用范围：代码审查/开发；仅作建议依据' },
    { id: 'SET-13', section: 'docs-data', name: '文档资产目录', code: 'DOC-ROOT', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-10', note: '统一文档、版本与证据引用' },
    { id: 'SET-14', section: 'docs-data', name: '需求 Excel 导入映射', code: 'MAP-REQ-IMPORT', ownerId: 'u-fang', version: 'v1.1', status: '启用', updatedAt: '2026-12-15', note: '字段映射、预检与冲突预览' },
    { id: 'SET-15', section: 'stats-notify', name: '版本就绪率指标', code: 'METRIC-VER-READY', ownerId: 'u-zhou', version: 'v1.0', status: '启用', updatedAt: '2026-12-14', note: '分母：当期应投产版本数；时点：每日 09:00 快照' },
    { id: 'SET-16', section: 'stats-notify', name: '门禁阻断通知规则', code: 'NOTIFY-GATE', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-13', note: '门禁变为阻断时通知责任人与版本负责人' },
    { id: 'SET-17', section: 'integrations', name: 'ITSM 外部平台（模拟）', code: 'EXT-ITSM', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-11', note: '同步成功不等于正式授权；授权需独立登记' },
    { id: 'SET-18', section: 'integrations', name: '代码仓库平台（模拟）', code: 'EXT-GIT', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-11', note: '只读引用提交与分支，不执行真实 Git 操作' },
    { id: 'SET-19', section: 'audit-ops', name: 'AI 任务执行审计', code: 'AUD-AI', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-20', note: '记录任务输入版本、输出、人工确认与源产物关系' },
    { id: 'SET-20', section: 'audit-ops', name: '后台任务恢复策略', code: 'OPS-RETRY', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-19', note: '失败重试前核验真实状态，禁止直接修改业务数据' },
  ],
  savedViews: [],
  managementFocus: [
    { id: 'MF-001', title: 'V1.2.0 窗口临近，程序/测试定版与 ITSM 均未完成', source: '版本 V1.2.0', ownerId: 'u-shen', status: '跟踪中' },
    { id: 'MF-002', title: 'REQ-2026-001 阻断疑问需业务在 12-22 前答复', source: '需求 REQ-2026-001', ownerId: 'u-lin', status: '待答复' },
  ],
  auditLog: [
    baseHistory('2026-12-20 10:40', '林晓', 'AI 任务', 'AI-2026-001 识别需求疑问（输入 rev2，已采纳 2 项）'),
    baseHistory('2026-12-20 11:30', '沈岚', 'AI 任务', 'AI-2026-004 分析版本就绪风险'),
  ],
}

function applyBatch2Seed(s: MockState) {
  const byCode = (code: string) => s.settings.find((x) => x.code === code)
  const h = (action: string, detail: string) => ({ at: '2026-12-20 09:00', actor: '方舟', action, detail })
  const meta: Record<string, { kind: string; data: Record<string, any> }> = {
    'TEAM-RD-01': { kind: 'team', data: { leadId: 'u-zhou', systems: ['sys-a', 'sys-b'], memberCount: 9, backupPairs: '陈工↔唐工；林晓↔周宁' } },
    'DEMO-A': { kind: 'system', data: { modules: ['交易入账', '对账工作台', '批量任务', '数据校验'], envs: ['SIT-DEMO-01', 'UAT-DEMO-01', '生产（模拟）'], deps: ['ITSM（模拟）', '代码仓库（模拟）'] } },
    'ROLE-RM': { kind: 'role', data: { actions: ['version.scope', 'version.material', 'version.itsm', 'version.verify', 'version.close'], scope: '应用系统 A、B', condition: '仅当前任职系统且在有效期内', fieldMask: '生产脚本仅显示合成内容' } },
    'SOD-01': { kind: 'sod', data: { rule: '代码提交人/整改人不得独立复核同一问题；维护申请人不得独立复核本人脚本', objects: 'Review 问题、维护脚本、资源调整审批' } },
    'WF-REQ-ANALYSIS': { kind: 'workflow', data: { nodes: [{ name: '提交分析评审', type: '人工', role: 'BA', required: true }, { name: '研发负责人审批', type: '人工', role: 'PM', required: true }, { name: '进入立项', type: '自动', role: '系统', required: false }], condition: '无未确认阻断疑问且规格非空', branch: '评审驳回 → 回到分析草稿', instances: 2, migrated: false } },
    'WF-VERSION-RELEASE': { kind: 'workflow', data: { nodes: [{ name: '正式范围锁定', type: '人工', role: 'RM', required: true }, { name: '程序定版', type: '人工', role: 'PM', required: true }, { name: '材料定版', type: '人工', role: 'RM', required: true }, { name: '测试定版', type: '人工', role: 'QA', required: true }, { name: 'ITSM 授权登记', type: '人工', role: 'RM', required: true }, { name: '执行登记', type: '人工', role: 'OPS', required: true }, { name: '独立验证与关闭', type: '人工', role: 'RM', required: true }], condition: '三类定版有效、ITSM 授权与当前基线/材料/测试一致', branch: '基线变化 → 重定版审批 → 重新核验', instances: 2, migrated: false } },
    'GATE-DEV-01': { kind: 'check', data: { level: '需求', condition: '开发 / 提测阶段', forced: true, gate: '阻断', evidence: '当前 Commit 与任务范围 Review 结论、整改复核记录、自测与联调记录', ownerId: 'u-xu' } },
    'GATE-REQ-01': { kind: 'check', data: { level: '需求', condition: '分析阶段', forced: true, gate: '阻断', evidence: '疑问答复与确认、分析评审记录（阻断疑问不可豁免）', ownerId: 'u-xu' } },
    'DICT-INV-STATUS': { kind: 'dict', data: { items: ['正常', '冻结中', '待复核'], standard: '业务主数据字典（合成）', pendingConfirm: true, owner: '业务确认人 顾敏' } },
    'CAL-2026': { kind: 'calendar', data: { workdays: '周一至周五', hoursPerDay: 8, unit: '人时（h）', holidays: '2027-01-01 元旦（模拟）' } },
    'AI-Q-DETECT': { kind: 'scenario', data: { model: 'MODEL-DEMO-A（模拟）', object: '需求', stage: '接收 / 分析', output: '疑问候选、规格差异候选', strategy: '只读合法材料 + 人工确认，不写正式基线', validation: '3 条合成样例通过', lastTest: null } },
    'KB-EXC-01': { kind: 'knowledge', data: { type: '工程规范', scope: '代码审查 / 开发 / 投产准备', source: '工程规范（合成）', approved: true, use: '仅作 AI 建议依据，未经审核不成为强制规则' } },
    'DOC-ROOT': { kind: 'doc', data: { version: 'v1.0', evidenceRef: 'EV-DOC-001', baseline: 'BL-DOC-2026-12', classification: '内部合成资料', owner: '方舟' } },
    'MAP-REQ-IMPORT': { kind: 'import', data: { columns: '需求标题→title；上游编号→upstream；来源系统→systemId；原文→excerpt', rows: 3, conflicts: 2, imported: 0, preview: [{ row: 1, title: '对账工作台筛选体验优化', upstream: 'DEMO-IMP-001', system: '应用系统 A', conflict: '与 REQ-2026-001 标题相似，待人工合并' }, { row: 2, title: '对账工作台导出格式优化', upstream: 'DEMO-BR-004', system: '应用系统 A', conflict: '' }, { row: 3, title: '批量续作治理', upstream: 'DEMO-BR-002', system: '应用系统 A', conflict: '重复：已存在同上游需求 REQ-2026-002' }], lastBatch: null } },
    'METRIC-VER-READY': { kind: 'metric', data: { formula: '就绪版本数 ÷ 当期应投产版本数 × 100%', denominator: '当期应投产版本数（0 个时显示缺值，不显示 0%）', caliber: '三类定版有效且 ITSM 授权与当前代码基线/材料版本/测试报告一致', snapshot: '每日 09:00 快照', value: '0%（0/1，V1.2.0 存在阻断）', verified: false } },
    'NOTIFY-GATE': { kind: 'notify', data: { trigger: '门禁变为阻断 / 失效 / 待复核', receivers: '对象责任人与版本负责人', channels: '站内消息 + 邮件（模拟）', forced: true, enabled: true } },
    'EXT-ITSM': { kind: 'integration', data: { platform: 'ITSM 外部平台（模拟）', serviceIdentity: 'svc-craft-itsm', capabilities: '读取时间申请、登记授权凭证（模拟）', authoritative: '外部编号与正式授权状态以 ITSM 为权威来源', mapping: 'ticket→externalNo；status→externalStatus；authNo→authorizationNo', conflict: false, lastAction: '对账（模拟）', lastResult: 'ITSM-DEMO-1024 状态待正式批准，差异 0', logs: ['2026-12-18 登记 ITSM-DEMO-1024', '2026-12-20 对账：外部状态待正式批准（同步成功不等于授权）'] } },
    'EXT-GIT': { kind: 'integration', data: { platform: '代码仓库平台（模拟）', serviceIdentity: 'svc-craft-git-readonly', capabilities: '只读提交与分支元数据（模拟）', authoritative: '代码基线与 Commit 以仓库为权威来源', mapping: 'commit→gitCommit；repo→repoName；branch→branchName', conflict: true, lastAction: '同步（模拟）', lastResult: '1 条未归属提交冲突待认领', logs: ['2026-12-19 只读同步 demo-app-a', '2026-12-20 检测到 1 条未归属提交冲突'] } },
    'AUD-AI': { kind: 'audit', data: { scope: 'AI 任务执行、输入版本、输出采纳、人工驳回与源产物关系', retention: '180 天（模拟）', corrections: 0 } },
    'OPS-RETRY': { kind: 'runtime', data: { policy: '先核验源状态与幂等，再合法重试；禁止直接改业务数据库', maxAttempts: 3, pending: 1 } },
  }
  for (const [code, info] of Object.entries(meta)) {
    const item = byCode(code)
    if (item) {
      item.kind = info.kind
      item.data = info.data
      item.history = [h('配置版本登记', `${item.name} ${item.version} 生效（合成）`)]
    }
  }
  const extra: SettingItem[] = [
    { id: 'SET-21', section: 'org', kind: 'module', name: '对账工作台模块', code: 'MOD-ACCT-WB', ownerId: 'u-zhou', version: 'v1.1', status: '启用', updatedAt: '2026-12-16', note: '业务模块及组件；被 REQ-2026-001 影响面引用', data: { systemId: 'sys-a', components: ['查询条件区', '结果列表', '对账计算引擎（不受影响）'], environments: ['SIT-DEMO-01', 'UAT-DEMO-01'], dependencies: ['库存状态字典'] }, history: [h('登记模块关系', '引用方：REQ-2026-001；历史保留')] },
    { id: 'SET-22', section: 'permission', kind: 'temp', name: '临时授权：林晓跨系统 B 只读', code: 'TMP-2026-011', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-19', note: '临时授权，不改变正式角色；到期自动失效', data: { userId: 'u-lin', userName: '林晓', scope: '应用系统 B 需求只读', actions: ['查看需求'], expires: '2026-12-31 18:00', approvedBy: '周宁' }, history: [h('临时授权审批通过', '期限 2026-12-31 18:00；到期自动失效')] },
    { id: 'SET-23', section: 'quality-rules', kind: 'checklist', name: '公共需求交付检查模板', code: 'CHK-COMMON-01', ownerId: 'u-xu', version: 'v1.2', status: '启用', updatedAt: '2026-12-15', note: '公共模板，被需求分析与版本交付继承', data: { level: '公共', items: ['来源与责任确认', '范围与业务规则完整', '疑问关闭与规格一致', '验收标准可验证'], inheritedBy: ['需求分析', '版本测试定版'], overrides: '版本层可追加专项检查，不可减少公共强制项' }, history: [h('发布检查模板 v1.2', '被 REQ-2026-001 / V1.2.0 引用')] },
    { id: 'SET-24', section: 'base-config', kind: 'metadata', name: '金额字段数据标准', code: 'STD-AMOUNT', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-14', note: '与数据校验规则联动', data: { field: '金额', type: 'Decimal(18,2)', rule: '>= 0（允许 0，负数阻断）', linkedRule: 'GATE-DEV-01 / REQ-2026-003 S02', qualityCheck: '空值、负数、非数字格式' }, history: [h('登记数据标准', '变更影响：REQ-2026-003 校验规则待重核')] },
    { id: 'SET-25', section: 'ai-knowledge', kind: 'model', name: '决策模型 A（模拟）', code: 'MODEL-DEMO-A', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-18', note: '模型身份/能力/用途/数据许可/资源；密钥仅掩码', data: { provider: '模拟模型平台', capability: ['文本理解', '差异生成', '测试用例候选'], purpose: '需求分析 / 设计覆盖 / 测试候选 / 版本就绪', dataLicense: '仅允许合成数据与演示资料，禁止外发真实客户资料', resource: '演示配额 2 核 / 每任务 ≤ 30s', keyMask: 'sk-****-demo', scenarios: ['AI-Q-DETECT'] }, history: [h('模型配置登记', '密钥仅显示掩码，不保存真实凭据')] },
    { id: 'SET-26', section: 'ai-knowledge', kind: 'prompt', name: '需求疑问识别 Prompt', code: 'PROMPT-Q-01', ownerId: 'u-fang', version: 'v1.2', status: '启用', updatedAt: '2026-12-18', note: '仅输出候选，引用原文来源', data: { template: '你是需求分析助手。仅依据给定原文与规格识别歧义，输出疑问标题、阻断建议、原文出处与缺证；不得自行补充业务口径，不得代替评审。', variables: '{{原文}} {{规格草稿}}', scenario: 'AI-Q-DETECT' }, history: [h('发布 Prompt v1.2', '验证集 3/3 通过（模拟小样本）')] },
    { id: 'SET-27', section: 'ai-knowledge', kind: 'validation', name: '疑问识别验证集（合成）', code: 'VAL-Q-01', ownerId: 'u-xu', version: 'v1.0', status: '启用', updatedAt: '2026-12-18', note: '验证集用于场景质量评估，不代表真实模型质量', data: { samples: 3, passed: 3, score: '100%（模拟 3 条样例）', cases: ['口径歧义识别', '缺字段识别', '重复需求提示'], lastRun: '2026-12-20 09:10' }, history: [h('验证集运行', '3/3 通过（模拟）')] },
    { id: 'SET-28', section: 'docs-data', kind: 'export', name: '需求摘要授权导出记录', code: 'EXP-2026-003', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-19', note: '授权字段与快照、脱敏及审计', data: { fields: ['需求编号', '标题', '阶段', '质量状态'], masked: true, exportCount: 1, lastExport: '2026-12-19 16:20', authorization: '周宁（研发负责人）', historyLog: ['2026-12-19 16:20 导出 3 行合成摘要（已脱敏）'] }, history: [h('授权导出登记', '仅合成字段，已脱敏')] },
    { id: 'SET-29', section: 'docs-data', kind: 'migration', name: '历史台账迁移批次（合成）', code: 'MIG-2026-001', ownerId: 'u-fang', version: 'v1.0', status: '待审核', updatedAt: '2026-12-20', note: '历史迁移及在途接管；未知项不补造', data: { source: '历史需求台账（合成 Excel）', rows: 12, takenOver: 8, unknown: 2, pending: 2, conflicts: ['2 行缺失上游编号（标记未知，不补造）', '2 行在途任务无对应需求（待人工接管）'], lastBatch: null }, history: [h('迁移预检', '12 行：可接管 8 / 未知 2 / 待处理 2')] },
    { id: 'SET-30', section: 'stats-notify', kind: 'template', name: '周报报告模板', code: 'TPL-WEEKLY', ownerId: 'u-zhou', version: 'v1.0', status: '启用', updatedAt: '2026-12-18', note: '事实数据、AI 摘要候选、人工补充、预测/推断/建议/缺证分开展示', data: { sections: ['事实数据（固定快照）', 'AI 摘要候选', '人工补充与复核', '预测与建议', '缺证与数据完整性'], format: 'Markdown / PDF（模拟）' }, history: [h('发布报告模板 v1.0', '被 RPT-001 / RPT-002 引用')] },
    { id: 'SET-31', section: 'audit-ops', kind: 'task', name: '需求通知批量推送（模拟）', code: 'BG-2026-051', ownerId: 'u-fang', version: 'v1.0', status: '失败', updatedAt: '2026-12-20 08:55', note: '第 2 次尝试超时，未伪造成功；可核验后合法重试', data: { job: '批量推送待办通知（合成）', attempts: 2, lastResult: '第 2 次尝试超时，部分通知未发送', recoverable: true }, history: [h('第 1 次尝试', '超时失败'), h('第 2 次尝试', '仍超时，保留失败状态')] },
    { id: 'SET-32', section: 'audit-ops', kind: 'task', name: 'AI 工作记录归档任务', code: 'BG-2026-052', ownerId: 'u-fang', version: 'v1.0', status: '成功', updatedAt: '2026-12-20 08:30', note: '部分成功后重试完成，历史尝试保留', data: { job: '归档 AI 任务记录（合成）', attempts: 2, lastResult: '全部 6 条记录归档成功' }, history: [h('部分成功', '第 1 次仅归档 4 条'), h('重试完成', '第 2 次补齐 2 条')] },
    { id: 'SET-33', section: 'audit-ops', kind: 'exception', name: 'REQ-2026-003 待办与源状态不一致', code: 'EXC-2026-011', ownerId: 'u-fang', version: 'v1.0', status: '待恢复', updatedAt: '2026-12-20 09:02', note: '业务异常及一致性核验：核验真实效果后由源流程处置，不直接改业务库', data: { object: 'REQ-2026-003 提测待办（合成）', diff: '待办仍显示待整改，源 Review 问题已进入待复核', proposal: '重新投影待办并保留原记录', checked: false }, history: [h('发现异常', '只读核验发现投影不一致，未自动修改')] },
    { id: 'SET-34', section: 'audit-ops', kind: 'security', name: '合成数据与敏感资料策略', code: 'SEC-DEMO-01', ownerId: 'u-fang', version: 'v1.0', status: '启用', updatedAt: '2026-12-17', note: '数据分类、模型与附件独立授权', data: { classification: '合成 / 内部演示', modelPolicy: '禁止向外部模型提供真实银行资料、代码、客户信息和凭据', attachmentPolicy: '仅合成附件；下载需授权', keyPolicy: '真实密钥仅掩码，不落库' }, history: [h('策略确认', '原型默认仅合成数据')] },
    { id: 'SET-35', section: 'audit-ops', kind: 'backup', name: '每日备份与恢复对账演练（模拟）', code: 'BAK-2026-1220', ownerId: 'u-fang', version: 'v1.0', status: '待恢复', updatedAt: '2026-12-20 03:00', note: '备份恢复后必须核验业务对账，缺证不视为恢复', data: { snapshot: 'SNAP-2026-12-20-0300', verified: false, lastResult: '恢复演练待执行', scope: '模拟业务数据（不含真实数据）' }, history: [h('备份完成', '生成快照 SNAP-2026-12-20-0300')] },
    { id: 'SET-36', section: 'audit-ops', kind: 'upgrade', name: '原型环境升级包（模拟）', code: 'UPG-DEMO-002', ownerId: 'u-fang', version: 'v0.2', status: '草稿', updatedAt: '2026-12-19', note: '授权环境及正式工程验证后升级，不直接生产操作', data: { targetVersion: 'v0.2-proto', env: '演示环境（模拟）', checks: ['工程构建通过', '数据兼容性预检', '回退方案'], verified: false }, history: [h('登记升级草稿', '待授权环境验证')] },
  ]
  s.settings.push(...extra)
  // 为复盘行动补充测试/知识/培养候选，供第二批发布验证
  const rt = s.retros[0]
  if (rt) {
    rt.actions.push(
      { id: 'ACT-003', category: '测试用例', title: '候选：异常被吞导致批量中断的回归用例', ownerId: 'u-xu', due: '2026-12-30', status: '草稿' },
      { id: 'ACT-004', category: '知识', title: '候选：批量任务异常处理案例知识', ownerId: 'u-zhou', due: '2026-12-30', status: '草稿' },
      { id: 'ACT-005', category: '培养', title: '候选：异常处理与日志规范专项培养', ownerId: 'u-chen', due: '2027-01-15', status: '草稿' },
    )
  }
  // 补充一张 AI 场景/知识候选用于审核发布演示
  s.settings.push({ id: 'SET-37', section: 'ai-knowledge', kind: 'scenario', name: '版本就绪风险分析场景（候选）', code: 'AI-VER-READY', ownerId: 'u-shen', version: 'v0.1', status: '候选验证', updatedAt: '2026-12-20', note: '候选场景，需样例测试与审核发布后生效', data: { model: 'MODEL-DEMO-A（模拟）', object: '版本', stage: 'ITSM 与就绪', output: '就绪风险与阻断清单候选', strategy: '只读门禁与范围，不改变门禁结论', validation: '待运行验证集', lastTest: null }, history: [h('创建候选场景', '等待验证集测试与审核发布')] })
  s.reports.forEach((r) => {
    r.history = r.history ?? [h('创建报告', `${r.template} · ${r.period}`)]
    if (r.status === '已发布') r.history.unshift({ at: r.publishedAt ?? '2026-12-20 09:30', actor: '周宁', action: '审核发布', detail: `发布 ${r.version}` })
  })
  // 第三批种子修正
  s.tasks.forEach((t) => {
    if (t.id === 'T-301') t.deps = []
  })
  const inc1 = s.incidents.find((i) => i.id === 'INC-001')
  if (inc1) {
    inc1.recoveryConfirmedBy = inc1.recoveryConfirmedBy ?? 'u-shen'
    inc1.recoveryConfirmedAt = inc1.recoveryConfirmedAt ?? '2026-12-18 03:10'
    inc1.recoveryProposedBy = inc1.recoveryProposedBy ?? 'u-han'
  }
  const req2 = s.requirements.find((r) => r.id === 'REQ-2026-002')
  if (req2?.verify && !req2.verify.results.some((x) => x.unitId === 'DU-REQ002-02')) {
    req2.verify.results.push({ unitId: 'DU-REQ002-02', techDone: false, bizDone: false, techStatus: '待验证', bizStatus: '待验证', evidence: '' })
  }
  s.requirements.forEach((r) => {
    if (r.close) {
      r.close.approval = r.close.approval ?? 'none'
    }
  })
  if (!s.gates.some((g) => g.id === 'G-009')) {
    s.gates.push({ id: 'G-009', objectType: 'version', objectId: 'V1.3.0', stage: '程序定版', rule: '版本级 Review（候选版本未到适用节点）', compute: 'not-applicable', status: '合法不适用', basis: 'V1.3.0 候选计划', evidence: '候选版本尚未进入程序定版，不适用；不显示为通过', ownerId: 'u-zhou', due: '2027-01-06', reason: '未到适用阶段', blocking: false, waivable: false, history: [] })
  }
  if (!s.gates.some((g) => g.id === 'G-010')) {
    s.gates.push({ id: 'G-010', objectType: 'requirement', objectId: 'REQ-2026-003', stage: '开发', rule: '接口日志字段命名建议（非阻断）', compute: 'advisory', status: '待检查', basis: 'REQ-2026-003 dev rev4', evidence: '日志字段建议统一为 errorCode/fieldName，不影响当前提测门禁', ownerId: 'u-xu', due: '2026-12-30', reason: '非阻断改进建议；可整改或申请风险接受（不得豁免必要阻断项）', blocking: false, waivable: true, history: [] })
  }
}

export function createSeedState(): MockState {
  const fresh = structuredClone(state)
  applyBatch2Seed(fresh)
  return fresh
}
