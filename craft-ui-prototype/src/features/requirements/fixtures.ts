import type { WorkspaceId } from '@/shared/workspaces'

export const stages = [
  '接收',
  '分析',
  '立项',
  '计划',
  '设计',
  '开发',
  'SIT',
  'UAT',
  '投产准备',
  '投产验证',
  '关闭',
] as const
export type RequirementStage = (typeof stages)[number]
export type Risk = '低' | '中' | '高' | '待核验'
export interface Requirement {
  id: string
  upstream: string
  name: string
  system: string
  category: string
  source: string
  requester: string
  owner: string
  role: string
  stage: RequirementStage
  execution: string
  quality: string
  approval: string
  delivery: string
  risk: Risk
  version: string
  plannedDate: string
  updated: string
  summary: string
  scopes: readonly WorkspaceId[]
  draft?: boolean
}
const systemA = ['personal', 'system', 'team', 'mixed'] as const
const systemB = ['personal', 'team', 'mixed'] as const
export const requirements: Requirement[] = [
  {
    id: 'REQ-2026-001',
    upstream: 'DEMO-BR-001',
    name: '对账工作台筛选体验优化',
    system: '应用系统 A',
    category: '功能优化',
    source: '上游需求',
    requester: '业务协作组',
    owner: '林晓',
    role: '需求分析',
    stage: '分析',
    execution: '执行中',
    quality: '待检查',
    approval: '待评审',
    delivery: '未计划',
    risk: '中',
    version: 'V1.2',
    plannedDate: '2026-12-28',
    updated: '2026-12-19',
    summary: '统一对账任务筛选与结果展示，补齐异常状态、条件保存和用户返回列表的交互设计。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-002',
    upstream: 'DEMO-BR-002',
    name: '批量任务处理状态反馈',
    system: '应用系统 A',
    category: '功能优化',
    source: '内部提出',
    requester: '产品协作组',
    owner: '陈宇',
    role: '研发负责',
    stage: '开发',
    execution: '执行中',
    quality: '待复核',
    approval: '已批准',
    delivery: '准备中',
    risk: '高',
    version: 'V1.2',
    plannedDate: '2026-12-24',
    updated: '2026-12-19',
    summary: '在批量操作过程中展示实际处理状态、部分成功和待核验结果。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-003',
    upstream: 'DEMO-BR-003',
    name: '跨系统接口字段调整',
    system: '应用系统 B',
    category: '集成改造',
    source: '上游需求',
    requester: '接口协作组',
    owner: '周宁',
    role: '质量验证',
    stage: 'SIT',
    execution: '执行中',
    quality: '阻断',
    approval: '已批准',
    delivery: '准备中',
    risk: '高',
    version: 'V2.0',
    plannedDate: '2026-12-26',
    updated: '2026-12-18',
    summary: '核对外部接口字段变更，验证影响范围和跨系统依赖。',
    scopes: systemB,
  },
  {
    id: 'REQ-2026-004',
    upstream: 'DEMO-BR-004',
    name: '报表数据来源及时间展示',
    system: '应用系统 A',
    category: '功能新增',
    source: '管理关注',
    requester: '管理协作组',
    owner: '林晓',
    role: '需求分析',
    stage: '接收',
    execution: '未开始',
    quality: '待检查',
    approval: '待评审',
    delivery: '未计划',
    risk: '待核验',
    version: '未安排',
    plannedDate: '2027-01-06',
    updated: '2026-12-18',
    summary: '为样例统计报表补充数据来源、统计时点及完整性提示。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-005',
    upstream: 'DEMO-BR-005',
    name: '应用配置统一展示',
    system: '应用系统 A',
    category: '内部治理',
    source: '内部提出',
    requester: '研发协作组',
    owner: '徐然',
    role: '研发负责',
    stage: '设计',
    execution: '执行中',
    quality: '待检查',
    approval: '已批准',
    delivery: '未计划',
    risk: '低',
    version: 'V1.3',
    plannedDate: '2027-01-08',
    updated: '2026-12-17',
    summary: '梳理配置来源及影响模块，设计统一的配置视图。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-006',
    upstream: 'DEMO-BR-006',
    name: '异常事项历史追溯',
    system: '应用系统 B',
    category: '功能新增',
    source: '内部提出',
    requester: '质量协作组',
    owner: '周宁',
    role: '质量验证',
    stage: 'UAT',
    execution: '待验收',
    quality: '待复核',
    approval: '已批准',
    delivery: '准备中',
    risk: '中',
    version: 'V2.0',
    plannedDate: '2026-12-29',
    updated: '2026-12-17',
    summary: '提供异常事项历史记录、状态来源及变更证据的回溯入口。',
    scopes: systemB,
  },
  {
    id: 'REQ-2026-007',
    upstream: 'DEMO-BR-007',
    name: '基础资料展示优化',
    system: '应用系统 A',
    category: '功能优化',
    source: '上游需求',
    requester: '产品协作组',
    owner: '林晓',
    role: '需求分析',
    stage: '计划',
    execution: '执行中',
    quality: '待检查',
    approval: '已批准',
    delivery: '未计划',
    risk: '低',
    version: 'V1.3',
    plannedDate: '2027-01-15',
    updated: '2026-12-16',
    summary: '统一基础资料查询和详情样式，并补充字段说明。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-008',
    upstream: 'DEMO-BR-008',
    name: '历史附件索引整理',
    system: '应用系统 B',
    category: '内部治理',
    source: '内部提出',
    requester: '研发协作组',
    owner: '陈宇',
    role: '研发负责',
    stage: '投产验证',
    execution: '待验收',
    quality: '通过',
    approval: '已批准',
    delivery: '待验证',
    risk: '低',
    version: 'V2.0',
    plannedDate: '2026-12-22',
    updated: '2026-12-15',
    summary: '整理历史附件的索引与引用关系，核验投产后实际展示。',
    scopes: systemB,
  },
  {
    id: 'REQ-2026-009',
    upstream: 'DEMO-BR-009',
    name: '任务提醒规则梳理',
    system: '应用系统 A',
    category: '功能优化',
    source: '管理关注',
    requester: '团队协作组',
    owner: '徐然',
    role: '研发负责',
    stage: '立项',
    execution: '未开始',
    quality: '待检查',
    approval: '待评审',
    delivery: '未计划',
    risk: '中',
    version: 'V1.3',
    plannedDate: '2027-01-12',
    updated: '2026-12-15',
    summary: '梳理任务提醒触发时点和消息展示方式。',
    scopes: systemA,
  },
  {
    id: 'REQ-2026-010',
    upstream: 'DEMO-BR-010',
    name: '展示字段说明完善',
    system: '应用系统 A',
    category: '内部治理',
    source: '内部提出',
    requester: '产品协作组',
    owner: '林晓',
    role: '需求分析',
    stage: '关闭',
    execution: '完成',
    quality: '通过',
    approval: '已批准',
    delivery: '已验证',
    risk: '低',
    version: 'V1.1',
    plannedDate: '2026-12-12',
    updated: '2026-12-12',
    summary: '补齐示例页面字段说明及验证材料。',
    scopes: systemA,
  },
]

export const requirementTabs = [
  '概览',
  '规格条目',
  '疑问',
  '技术设计',
  '任务计划',
  '检查门禁',
  '代码Review',
  '测试验收',
  '交付单元',
  '变更',
  '文档证据',
  '历史',
] as const
export type RequirementTab = (typeof requirementTabs)[number]
export interface DetailProjection {
  title: string
  description: string
  columns: readonly string[]
  rows: readonly (readonly string[])[]
}
export function detailProjection(
  requirement: Requirement,
  tab: Exclude<RequirementTab, '概览'>,
): DetailProjection {
  const id = requirement.id
  const linked = id.replace('REQ-', '')
  const projections: Record<Exclude<RequirementTab, '概览'>, DetailProjection> = {
    规格条目: {
      title: '结构化规格及追踪',
      description: '规格版本、主要归属与验收标准',
      columns: ['条目编号', '规格内容', '版本', '验收标准', '适用范围', '状态'],
      rows: [
        [
          `${linked}-S01`,
          '主要业务交互与处理规则',
          'V0.1',
          '按样例业务场景验证',
          requirement.system,
          '待评审',
        ],
        [
          `${linked}-S02`,
          '异常及输入边界规则',
          'V0.1',
          '异常状态独立展示',
          requirement.system,
          '待核验',
        ],
      ],
    },
    疑问: {
      title: '需求疑问',
      description: '责任人、答复及确认状态',
      columns: ['疑问编号', '疑问', '责任人', '期限', '阻断影响', '状态'],
      rows: [
        [
          `${linked}-Q01`,
          '数据与字段适用范围待确认',
          requirement.owner,
          requirement.plannedDate,
          '分析阶段',
          '待答复',
        ],
      ],
    },
    技术设计: {
      title: '技术方案及影响面',
      description: '系统、模块、数据和共享组件影响记录',
      columns: ['影响类型', '影响对象', '设计说明', '依据', '状态'],
      rows: [
        ['系统范围', requirement.system, '示例系统内变更', '方案草稿', '待评审'],
        ['共享依赖', '共用界面组件', '评估影响并记录回归范围', '影响清单', '待核验'],
      ],
    },
    任务计划: {
      title: '研发任务计划',
      description: 'WBS 分解、责任与验收成果',
      columns: ['WBS', '任务', '责任人', '开始日期', '计划完成', '状态'],
      rows: [
        [
          '1.1',
          '需求分析及确认',
          requirement.owner,
          '2026-12-19',
          requirement.plannedDate,
          '进行中',
        ],
        ['1.2', '设计及实现', '示例研发人员', '待安排', requirement.plannedDate, '待计划'],
      ],
    },
    检查门禁: {
      title: '检查项与门禁条件',
      description: '实际证据、影响和阻断条件分别记录',
      columns: ['检查项', '适用阶段', '责任人', '证据', '结果'],
      rows: [
        ['范围及影响检查', '分析', requirement.owner, '样例记录', '待核验'],
        ['开发准出检查', '开发', '示例质量责任人', '待补充', '待检查'],
      ],
    },
    代码Review: {
      title: '代码审查覆盖',
      description: '实际变更、审查任务及问题记录',
      columns: ['仓库', '变更依据', '覆盖范围', '问题', '状态'],
      rows: [['示例代码仓库', '待关联 Commit', '待确定', '待核验', '未执行']],
    },
    测试验收: {
      title: 'SIT / UAT 及规格覆盖',
      description: '分别展示测试对象、覆盖及验收证据',
      columns: ['验证类型', '实际对象', '覆盖情况', '验证责任', '结果'],
      rows: [
        ['SIT', '候选交付范围', '待关联', '示例测试责任人', '待验证'],
        ['UAT', '候选验收范围', '待确认', '示例业务责任人', '待验证'],
      ],
    },
    交付单元: {
      title: '交付单元及版本关联',
      description: '独立单元与版本、技术及业务验证',
      columns: ['交付单元', '交付内容', '候选版本', '技术验证', '业务验证', '状态'],
      rows: [
        [`${linked}-DU01`, requirement.name, requirement.version, '待验证', '待验证', '待纳入'],
      ],
    },
    变更: {
      title: '变更及基线记录',
      description: '变更原因、影响和批准依据',
      columns: ['版本', '变更事项', '类型', '批准依据', '状态'],
      rows: [['V0.1', '初始范围记录', '初始基线', '待核验', '草稿']],
    },
    文档证据: {
      title: '文档与业务证据',
      description: '按实际内容版本与业务引用组织',
      columns: ['文档名称', '类型', '版本', '引用用途', '状态'],
      rows: [
        ['需求说明（模拟）', '需求材料', 'V0.1', '范围分析', '待核验'],
        ['验收标准（模拟）', '业务规格', 'V0.1', '验证依据', '草稿'],
      ],
    },
    历史: {
      title: '生命周期及历史记录',
      description: '时间、实际主体、来源及变化',
      columns: ['时间', '事项', '主体', '来源', '结果'],
      rows: [
        [requirement.updated, '更新原型示例记录', requirement.owner, '本地模拟投影', '已记录'],
        ['2026-12-12', '登记样例需求', '示例人员', '本地模拟投影', '已记录'],
      ],
    },
  }
  return projections[tab]
}
