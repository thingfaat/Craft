export type StageKey =
  | 'receive'
  | 'analysis'
  | 'project'
  | 'plan'
  | 'design'
  | 'dev'
  | 'sit'
  | 'uat'
  | 'prep'
  | 'verify'
  | 'close'

export const STAGES: { key: StageKey; label: string }[] = [
  { key: 'receive', label: '接收' },
  { key: 'analysis', label: '分析' },
  { key: 'project', label: '立项' },
  { key: 'plan', label: '计划' },
  { key: 'design', label: '设计' },
  { key: 'dev', label: '开发' },
  { key: 'sit', label: 'SIT' },
  { key: 'uat', label: 'UAT' },
  { key: 'prep', label: '投产准备' },
  { key: 'verify', label: '投产验证' },
  { key: 'close', label: '关闭' },
]

export type RoleKey = 'BA' | 'PM' | 'DEV' | 'QA' | 'RM' | 'OPS' | 'BUSINESS' | 'ADMIN'

export interface User {
  id: string
  name: string
  role: RoleKey
  roleLabel: string
  title: string
  initials: string
  systems: string[]
  skills: string[]
  standardHours: number
  unavailableHours: number
  opsReserveHours: number
  backupOf?: string
  growth?: string
  evidence?: string[]
  growthEvidence?: string[]
}

export interface SystemInfo {
  id: string
  name: string
  code: string
  ownerId: string
  description: string
}

export interface Question {
  id: string
  text: string
  proposer: string
  ownerId: string
  answererId: string
  due: string
  blocking: boolean
  status: 'pending' | 'answered' | 'confirmed'
  answer?: string
  sourceRef?: string
  aiGenerated?: boolean
}

export interface SpecItem {
  id: string
  title: string
  text: string
  sourceRef: string
  version: number
  history?: { version: number; text: string; at: string; reason?: string }[]
}

export interface AcceptanceItem {
  id: string
  text: string
  specIds: string[]
}

export interface AnalysisData {
  overview: string
  scope: string
  rules: string[]
  specs: SpecItem[]
  acs: AcceptanceItem[]
  questions: Question[]
  reviewStatus: 'none' | 'submitted' | 'approved'
  reviewComment?: string
  srsVersion?: string
  srsHistory?: { version: string; at: string; actor: string; specVersions: string }[]
}

export interface ProjectData {
  feasibility: string
  estimates: string
  externalId?: string
  externalStatus: '未发起' | '待审批' | '已批准' | '已拒绝' | '未知'
  materials: string[]
  approved: boolean
  earlyPrepAllowed: boolean
}

export interface PlanCandidate {
  id: string
  title: string
  ownerId: string
  estimateH: number
  start: string
  end: string
  deliverable: string
  acceptance: string
  stage: StageKey
  week: string
}

export interface PlanData {
  objective: string
  milestones: string[]
  approved: boolean
  originalApprovedAt?: string
  candidates?: PlanCandidate[]
}

export interface DesignData {
  summary: string
  sections: { title: string; content: string }[]
  impacts: string[]
  coverageChecked: boolean
  reviewStatus: 'none' | 'submitted' | 'approved'
}

export interface Commit {
  id: string
  taskId: string
  message: string
  repo: string
  files: string[]
  baseline: string
  at: string
}

export interface ReviewIssue {
  id: string
  title: string
  severity: '严重' | '一般' | '提示'
  status: 'open' | 'fixed' | 'verified' | 'rejected'
  commitId: string
  taskId: string
  file: string
  line: number
  description: string
  reason?: string
  aiSuggestion?: string
  history: { at: string; actor: string; action: string; detail: string }[]
}

export interface DevData {
  selfTestDone: boolean
  selfTestNote: string
  commits: Commit[]
  issues: ReviewIssue[]
  submitStatus: 'idle' | 'blocked' | 'submitted' | 'passed'
  integrationTested: boolean
  aiContext?: string
}

export interface TestCase {
  id: string
  title: string
  type: '正常' | '异常' | '边界'
  specRef: string
  expected: string
  actual?: string
  evidence?: string
  status: 'candidate' | 'pending' | 'passed' | 'failed'
  executor?: string
  executedAt?: string
}

export interface Defect {
  id: string
  title: string
  severity: string
  status: 'open' | 'confirmed' | 'fixed' | 'verified'
  blocking?: boolean
  caseId?: string
  ownerId?: string
  history?: HistoryEntry[]
}

export interface SitData {
  env: string
  cases: TestCase[]
  defects: Defect[]
  reportVersion?: string
  passed: boolean
  passedAt?: string
  basisInvalidated?: boolean
  invalidatedReason?: string
}

export interface UatData {
  scenarios: {
    id: string
    title: string
    standard: string
    scope?: string
    status: 'pending' | 'passed' | 'failed'
    confirmedBy?: string
    evidence?: string
    confirmedAt?: string
  }[]
  confirmed: boolean
  confirmedBy?: string
}

export interface DeliveryUnit {
  id: string
  name: string
  versionId: string
  status: '未验证' | 'SIT通过' | '待投产' | '已验证' | '已交付'
  scope: string
}

export interface PrepData {
  units: DeliveryUnit[]
  materials: { name: string; done: boolean }[]
  scriptReviewed: boolean
  ready: boolean
}

export interface VerifyData {
  actualVersion?: string
  results: {
    unitId: string
    techDone: boolean
    bizDone: boolean
    techStatus?: '通过' | '失败' | '待验证' | '延迟验证'
    bizStatus?: '通过' | '失败' | '待验证' | '延迟验证'
    evidence: string
    verifiedBy?: string
    verifiedAt?: string
  }[]
  closed: boolean
}

export interface ChangeRecord {
  id: string
  title: string
  reason: string
  before: string
  after: string
  status: 'draft' | 'submitted' | 'approved'
  submittedBy?: string
  at: string
}

export interface HistoryEntry {
  at: string
  actor: string
  action: string
  detail: string
}

export interface Requirement {
  id: string
  title: string
  systemId: string
  upstream: string
  type: string
  ownerId: string
  priority: '高' | '中' | '低'
  risk: '高' | '中' | '低'
  currentStage: StageKey
  delivery: string
  quality: string
  candidateVersions: string[]
  plannedEnd: string
  createdAt: string
  rev: number
  rawMaterial?: { name: string; source: string; excerpt: string; receivedAt: string }
  duplicateOf?: string
  analysis?: AnalysisData
  project?: ProjectData
  plan?: PlanData
  design?: DesignData
  dev?: DevData
  sit?: SitData
  uat?: UatData
  prep?: PrepData
  verify?: VerifyData
  close?: {
    archived: boolean
    summary?: string
    legacy?: string
    closed: boolean
    closedAt?: string
    approval?: 'none' | 'submitted' | 'approved'
    approvedBy?: string
    approvedAt?: string
  }
  changes: ChangeRecord[]
  history: HistoryEntry[]
}

export interface Task {
  id: string
  requirementId: string
  title: string
  stage: StageKey
  ownerId: string
  collaborators: string[]
  estimateH: number
  actualH: number
  start: string
  end: string
  status: '待办' | '进行中' | '已完成' | '阻塞'
  progress: number
  deps: string[]
  leaf: boolean
  parentId?: string
  versionId?: string
  week: string
  deliverable: string
  acceptance: string
  source: string
  accepted?: boolean
  acceptanceNote?: string
}

export type VersionNodeKey =
  | 'plan'
  | 'prep'
  | 'program'
  | 'material'
  | 'test'
  | 'itsm'
  | 'reversion'
  | 'execute'
  | 'verify'
  | 'close'

export interface VersionNode {
  key: VersionNodeKey
  label: string
  date: string
  status: 'pending' | 'in_progress' | 'blocked' | 'approved' | 'invalid' | 'done'
  ownerId: string
  note: string
}

export interface Version {
  id: string
  name: string
  systemId: string
  window: string
  method: '正常' | '特殊' | '紧急'
  ownerId: string
  status: string
  candidateReqIds: string[]
  candidateUnitIds: string[]
  formalReqIds: string[]
  formalUnitIds: string[]
  scopeLocked: boolean
  programBaseline?: string
  programApproved?: boolean
  programApprovedBaseline?: string
  materialVersion: string
  materialReviewed: boolean
  materialApproved?: boolean
  materialApprovedVersion?: string
  testApproved?: boolean
  testReportVersion?: string
  itsm: {
    ticket: string
    status: '未申请' | '待正式批准' | '已授权' | '已失效'
    authBaseline?: string
    authExpires?: string
    source?: string
  }
  execution?: {
    runbookVersion: string
    status: '未执行' | '执行中' | '全部成功' | '部分成功' | '执行失败' | '已回退' | '回退失败'
    actualScope: string[]
    failedUnitIds?: string[]
    attempts: number
    note: string
    at?: string
  }
  verification?: {
    results: {
      unitId: string
      tech: boolean
      biz: boolean
      techStatus?: '通过' | '失败' | '待验证' | '延迟验证'
      bizStatus?: '通过' | '失败' | '待验证' | '延迟验证'
      evidence: string
      verifiedBy?: string
      verifiedAt?: string
    }[]
    closed: boolean
  }
  residualChecks?: Record<string, string>
  reversion?: {
    reason: string
    newBaseline: string
    approved: boolean
    submittedAt?: string
    approvedAt?: string
  }
  nodes: VersionNode[]
  history: HistoryEntry[]
}

export interface Gate {
  id: string
  objectType: 'requirement' | 'version' | 'maintenance' | 'production'
  objectId: string
  stage: string
  rule: string
  compute:
    | 'req-analysis'
    | 'req-dev'
    | 'req-sit'
    | 'req-uat'
    | 'req-close'
    | 'version-program'
    | 'version-test'
    | 'version-itsm'
    | 'maintenance-review'
    | 'requirement-verify'
    | 'not-applicable'
    | 'advisory'
  status: '待检查' | '通过' | '阻断' | '待复核' | '失效' | '未知' | '风险接受' | '合法不适用'
  basis: string
  evidence: string
  ownerId: string
  due: string
  reason: string
  blocking: boolean
  waivable: boolean
  waiver?: { scope: string; reason?: string; compensation: string; due: string; approvedBy: string }
  history: { at: string; actor: string; from: string; to: string; note: string }[]
}

export type AiType =
  | 'question-detect'
  | 'minutes-analyze'
  | 'spec-generate'
  | 'spec-diff'
  | 'feasibility'
  | 'task-split'
  | 'design-draft'
  | 'design-coverage'
  | 'dev-context'
  | 'code-review'
  | 'test-cases'
  | 'sit-regression'
  | 'uat-scenarios'
  | 'prep-materials'
  | 'verify-analyze'
  | 'close-summary'
  | 'version-readiness'
  | 'team-advice'
  | 'maintenance-plan'
  | 'retro'

export interface AiOutput {
  id: string
  title: string
  detail: string
  before?: string
  after?: string
  sources: string[]
  facts: string[]
  assumptions: string[]
  gaps: string[]
  actionable?:
    | 'question'
    | 'spec'
    | 'spec-new'
    | 'task'
    | 'design'
    | 'design-draft'
    | 'project-draft'
    | 'dev-context'
    | 'testcase'
    | 'uat-scenario'
    | 'prep-material'
    | 'close-summary'
    | 'maintenance-draft'
    | 'advice'
    | 'review-suggestion'
  adopted?: boolean
  edited?: boolean
  payload?: Record<string, unknown>
}

export interface AiTask {
  id: string
  type: AiType
  title: string
  targetType: 'requirement' | 'version' | 'production' | 'code' | 'team'
  targetId: string
  stageLabel: string
  inputVersion: string
  status: 'completed' | 'failed' | 'cancelled' | 'running'
  createdAt: string
  actorName: string
  materials: string[]
  outputs: AiOutput[]
  decision: 'pending' | 'adopted' | 'partial' | 'rejected' | 'expired'
  rejectReason?: string
  note?: string
}

export interface ApprovalItem {
  id: string
  title: string
  objectType: string
  objectId: string
  objectLabel: string
  requiredRole: RoleKey
  status: 'pending' | 'approved' | 'rejected'
  requestedBy: string
  requestedAt: string
  detail: string
  onApprove?: string
  decidedBy?: string
  decidedAt?: string
  comment?: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  objectId?: string
  objectType?: string
  at: string
  read: boolean
  tone: 'info' | 'warning' | 'success'
}

export interface Incident {
  id: string
  title: string
  systemId: string
  service: string
  source: string
  occurredAt: string
  foundAt: string
  level: string
  impact: string
  potentialImpact: string
  ownerId: string
  status: '已登记' | '响应中' | '部分恢复' | '待确认恢复' | '已恢复' | '已关闭'
  timeline: HistoryEntry[]
  recoveryEvidence?: string
  recoveryProposedBy?: string
  recoveryConfirmedBy?: string
  recoveryConfirmedAt?: string
  relatedProblemIds: string[]
}

export interface Problem {
  id: string
  title: string
  incidentIds: string[]
  rootCauseStatus: '调查中' | '假设待确认' | '根因已确认'
  hypotheses: { text: string; counter?: string; confirmed: boolean }[]
  suspectedVersion: string
  confirmedVersion?: string
  fixReqId?: string
  fixVersionId?: string
  effectVerified: boolean
  independentReviewed?: boolean
  closed?: boolean
  closedAt?: string
  ownerId: string
  due: string
  status: string
  history: HistoryEntry[]
}

export interface Maintenance {
  id: string
  title: string
  applicantId: string
  scope: string
  type: '参数维护' | '数据修复' | '应急维护'
  reason: string
  risk: '高' | '中' | '低'
  window: string
  scriptVersion: string
  script: string
  reviewValid: boolean
  reviewedBy?: string
  itSM: string
  authStatus: '未申请' | '待授权' | '已授权' | '已失效'
  authScriptVersion?: string
  execution: {
    status: '未执行' | '执行成功' | '部分成功' | '执行失败' | '已回退'
    note: string
    at?: string
    attempts?: number
  }
  rollbackNote?: string
  aiDraft?: string
  verification: { tech: boolean; biz: boolean; data: boolean; note: string }
  closed?: boolean
  closedAt?: string
  parameters: { name: string; before: string; target: string; actual?: string; expiry: string }[]
  history: HistoryEntry[]
}

export interface Retro {
  id: string
  title: string
  incidentIds: string[]
  problemIds: string[]
  confirmedRootCause: string
  processGaps: string[]
  actions: {
    id: string
    category: '检查规则' | 'Review规则' | '测试用例' | '知识' | '培养'
    title: string
    ownerId: string
    due: string
    status: '草稿' | '待审核' | '已发布'
    enabled?: boolean
  }[]
  status: '草稿' | '已审核'
  effect: string
}

export interface CodeRule {
  id: string
  name: string
  scope: string
  version: string
  severity: string
  status: '已发布' | '候选验证' | '已停用'
  description: string
}

export interface CodeRepo {
  id: string
  name: string
  systemId: string
  branch: string
  coverage: '完整' | '部分' | '失败' | '未审'
  lastScan: string
}

export interface ReviewTask {
  id: string
  layer: 'Commit' | 'Task' | 'Requirement' | 'Version'
  target: string
  targetId: string
  ruleVersion: string
  baseline: string
  status: '已完成' | '已阻断' | '部分覆盖' | '待执行'
  issues: number
  attempt: number
  at: string
}

export interface ReportItem {
  id: string
  title: string
  template: '日报' | '周报' | '月报' | '专项'
  scope: string
  period: string
  version: string
  snapshot: string
  ownerId: string
  status: '草稿' | '待审核' | '已发布' | '已更正'
  publishedAt?: string
  summary: string
  history?: HistoryEntry[]
  correctionNote?: string
  archived?: boolean
}

export interface SettingData {
  [key: string]: unknown
  mapping?: string
  leadId?: string
  systemId?: string
  lastBatch?: {
    at: string
    rows?: number
    imported?: number
    conflicts?: number
    takenOver?: number
    unknown?: number
  } | null
  nodes?: (string | { name: string; type: string; role: string; required: boolean })[]
  preview?: { row: number; title: string; upstream: string; system: string; conflict: string }[]
  lastTest?: { at: string; result: string; actor: string } | null
  checks?: string[]
  fields?: string[]
  historyLog?: string[]
  conflicts?: string[] | number
  items?: string[]
  sections?: string[]
  systems?: string[]
  modules?: string[]
  components?: string[]
  environments?: string[]
  dependencies?: string[]
  envs?: string[]
  deps?: string[]
  inheritedBy?: string[]
  actions?: string[]
  capability?: string[]
  cases?: string[]
  logs?: string[]
  attempts?: number
  memberCount?: number
  exportCount?: number
  takenOver?: number
  unknown?: number
  pending?: number
  rows?: number
  instances?: number
  checked?: boolean
  forced?: boolean
  verified?: boolean
  pendingConfirm?: boolean
  migrated?: boolean
  masked?: boolean
  conflict?: boolean
}

export interface SettingItem {
  id: string
  section: string
  kind?: string
  name: string
  code: string
  ownerId: string
  version: string
  status:
    | '启用'
    | '草稿'
    | '停用'
    | '待审核'
    | '候选验证'
    | '已发布'
    | '已失效'
    | '成功'
    | '失败'
    | '待恢复'
  updatedAt: string
  note: string
  data?: SettingData
  history?: HistoryEntry[]
}

export interface GlobalSearchResult {
  type: string
  id: string
  title: string
  subtitle: string
  route: string
}

export interface MockState {
  schema: number
  actorId: string
  space: 'personal' | 'team' | 'system' | 'all'
  systemFocus: string
  users: User[]
  systems: SystemInfo[]
  requirements: Requirement[]
  tasks: Task[]
  versions: Version[]
  gates: Gate[]
  aiTasks: AiTask[]
  approvals: ApprovalItem[]
  notifications: NotificationItem[]
  incidents: Incident[]
  problems: Problem[]
  maintenances: Maintenance[]
  retros: Retro[]
  codeRules: CodeRule[]
  codeRepos: CodeRepo[]
  reviewTasks: ReviewTask[]
  reports: ReportItem[]
  settings: SettingItem[]
  savedViews: { id: string; name: string; query: Record<string, string> }[]
  managementFocus: { id: string; title: string; source: string; ownerId: string; status: string }[]
  auditLog: HistoryEntry[]
}

export interface Res {
  ok: boolean
  message: string
}
