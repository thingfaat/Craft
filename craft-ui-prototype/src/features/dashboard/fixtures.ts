import type { MenuId } from '@/shared/menus'
import type { WorkbenchTemplate } from '@/shared/workspaces'

export type WorkbenchView = 'overview' | 'risk' | 'attention'
export type WidgetTarget = MenuId | 'risk' | 'attention'
export type WidgetSection =
  '个人工作' | '交付与计划' | '团队与资源' | '质量治理' | '版本与生产' | '管理分析'
export interface WidgetRow {
  label: string
  value: string
  detail?: string
  progress?: number
}
export interface WorkbenchWidget {
  id: string
  title: string
  section: WidgetSection
  templates: readonly WorkbenchTemplate[]
  value: string
  caption: string
  rows: readonly WidgetRow[]
  target: WidgetTarget
  tone?: 'risk' | 'neutral' | 'success'
}
export interface TodayAction {
  id: string
  type: string
  title: string
  scope: string
  deadline: string
  status: '待处理' | '处理中' | '等待' | '逾期'
  target: MenuId
}
const all = ['personal', 'system', 'team', 'mixed'] as const
const systemAndMixed = ['system', 'mixed'] as const
const teamAndSystem = ['system', 'team'] as const
const management = ['system', 'team', 'mixed'] as const
const personalAndManagement = ['personal', 'system', 'mixed'] as const
const personalAndTeam = ['personal', 'system', 'team'] as const

// 以 DD-08.5-D 的 WBC 编号匹配候选模板，所有数值都是独立的原型模拟投影。
export const widgets: WorkbenchWidget[] = [
  {
    id: 'WBC-002',
    title: '个人任务',
    section: '个人工作',
    templates: ['personal'],
    value: '8',
    caption: '当前参与任务',
    rows: [
      { label: '今日待开始', value: '2 项' },
      { label: '执行中', value: '4 项' },
      { label: '待验收', value: '2 项' },
    ],
    target: 'M03-01',
  },
  {
    id: 'WBC-003',
    title: '个人质量',
    section: '个人工作',
    templates: ['personal'],
    value: '3 项',
    caption: '待处理质量事项',
    rows: [
      { label: '检查整改', value: '1 项' },
      { label: '代码审查整改', value: '2 项' },
      { label: '独立复核', value: '待处理' },
    ],
    target: 'M05-01',
    tone: 'risk',
  },
  {
    id: 'WBC-004',
    title: '个人周计划',
    section: '个人工作',
    templates: ['personal'],
    value: '5 天',
    caption: '本周安排',
    rows: [
      { label: '周一 · 需求分析', value: '4h' },
      { label: '周三 · 联调验证', value: '6h' },
      { label: '周五 · 需求评审', value: '2h' },
    ],
    target: 'M03-03',
  },
  {
    id: 'WBC-005',
    title: '个人容量',
    section: '个人工作',
    templates: ['personal'],
    value: '12h',
    caption: '本周剩余容量',
    rows: [
      { label: '有效时间', value: '32h', progress: 100 },
      { label: '已分配', value: '20h', progress: 63 },
      { label: '剩余', value: '12h', progress: 37 },
    ],
    target: 'M04-02',
  },
  {
    id: 'WBC-006',
    title: '个人成长',
    section: '个人工作',
    templates: ['personal'],
    value: '2 项',
    caption: '培养目标进行中',
    rows: [
      { label: '模块设计实践', value: '进行中', progress: 60 },
      { label: '质量规则学习', value: '待复核', progress: 85 },
    ],
    target: 'M04-05',
  },
  {
    id: 'WBC-008',
    title: '管理关注事项',
    section: '管理分析',
    templates: systemAndMixed,
    value: '3 项',
    caption: '需要持续跟踪',
    rows: [
      { label: '交付依赖等待确认', value: '跟踪中' },
      { label: '投产窗口冲突', value: '待决定' },
      { label: '容量调整落实', value: '待核验' },
    ],
    target: 'attention',
    tone: 'risk',
  },
  {
    id: 'WBC-009',
    title: '交付概览',
    section: '交付与计划',
    templates: systemAndMixed,
    value: '18 项',
    caption: '本周期计划交付',
    rows: [
      { label: '已验证交付', value: '7 项', progress: 39 },
      { label: '投产准备', value: '6 项', progress: 33 },
      { label: '待排期', value: '5 项', progress: 28 },
    ],
    target: 'M09-01',
  },
  {
    id: 'WBC-010',
    title: '里程碑及预测',
    section: '交付与计划',
    templates: management,
    value: '4 个',
    caption: '近期关键里程碑',
    rows: [
      { label: '技术设计评审', value: '12-21' },
      { label: 'SIT 准入', value: '12-23' },
      { label: '投产准备', value: '预测待核验' },
    ],
    target: 'M03-03',
  },
  {
    id: 'WBC-011',
    title: '交付进度矩阵',
    section: '交付与计划',
    templates: systemAndMixed,
    value: '3 阶段',
    caption: '阶段进度样例',
    rows: [
      { label: '分析与设计', value: '72%', progress: 72 },
      { label: '研发与测试', value: '54%', progress: 54 },
      { label: '投产验证', value: '28%', progress: 28 },
    ],
    target: 'M02-01',
  },
  {
    id: 'WBC-012',
    title: '人员容量冲突',
    section: '团队与资源',
    templates: management,
    value: '2 人日',
    caption: '预计缺口需复核',
    rows: [
      { label: '系统 A · 周一', value: '1 人日' },
      { label: '联调验证 · 周三', value: '1 人日' },
    ],
    target: 'M04-02',
    tone: 'risk',
  },
  {
    id: 'WBC-013',
    title: '团队能力矩阵',
    section: '团队与资源',
    templates: teamAndSystem,
    value: '8 人',
    caption: '当前示例团队成员',
    rows: [
      { label: '研发实现', value: '6 人' },
      { label: '测试验证', value: '3 人' },
      { label: '生产支持', value: '2 人' },
    ],
    target: 'M04-03',
  },
  {
    id: 'WBC-014',
    title: '主备覆盖',
    section: '团队与资源',
    templates: teamAndSystem,
    value: '75%',
    caption: '示例模块主备覆盖',
    rows: [
      { label: '业务模块 A', value: '已覆盖' },
      { label: '服务模块 B', value: '缺少备份' },
      { label: '共享组件 C', value: '已覆盖' },
    ],
    target: 'M04-05',
  },
  {
    id: 'WBC-015',
    title: '任务依赖分布',
    section: '交付与计划',
    templates: teamAndSystem,
    value: '4 条',
    caption: '待处理前置依赖',
    rows: [
      { label: '系统内前置', value: '2 条' },
      { label: '跨系统联调', value: '2 条' },
    ],
    target: 'M03-03',
  },
  {
    id: 'WBC-016',
    title: '资源协调预演',
    section: '团队与资源',
    templates: management,
    value: '2 方案',
    caption: '待确认的协调候选',
    rows: [
      { label: '任务拆分与交接', value: '待核验' },
      { label: '联调支持窗口', value: '待确认' },
    ],
    target: 'M04-04',
  },
  {
    id: 'WBC-017',
    title: '实际投入结构',
    section: '团队与资源',
    templates: all,
    value: '32h',
    caption: '本周期示例投入',
    rows: [
      { label: '研发', value: '20h', progress: 63 },
      { label: '质量与测试', value: '8h', progress: 25 },
      { label: '运维支持', value: '4h', progress: 12 },
    ],
    target: 'M03-04',
  },
  {
    id: 'WBC-018',
    title: '培养与治理',
    section: '团队与资源',
    templates: teamAndSystem,
    value: '3 项',
    caption: '培养与改进目标',
    rows: [
      { label: '新增模块主备', value: '进行中' },
      { label: '复盘案例学习', value: '待验收' },
      { label: '设计评审实践', value: '计划中' },
    ],
    target: 'M04-05',
  },
  {
    id: 'WBC-019',
    title: '门禁阻断',
    section: '质量治理',
    templates: personalAndManagement,
    value: '2 项',
    caption: '需要核验的门禁条件',
    rows: [
      { label: '测试覆盖证据', value: '阻断' },
      { label: 'Review 整改复核', value: '待处理' },
    ],
    target: 'M05-02',
    tone: 'risk',
  },
  {
    id: 'WBC-020',
    title: 'CheckList 态势',
    section: '质量治理',
    templates: personalAndTeam,
    value: '12 / 15',
    caption: '示例检查完成情况',
    rows: [
      { label: '已完成', value: '12 项', progress: 80 },
      { label: '待复核', value: '2 项' },
      { label: '未开始', value: '1 项' },
    ],
    target: 'M05-01',
  },
  {
    id: 'WBC-021',
    title: 'AI 审查覆盖',
    section: '质量治理',
    templates: systemAndMixed,
    value: '76%',
    caption: '覆盖率仅供原型展示',
    rows: [
      { label: '已覆盖变更', value: '19 项', progress: 76 },
      { label: '待扫描', value: '5 项' },
      { label: '范围未知', value: '1 项' },
    ],
    target: 'M06-01',
  },
  {
    id: 'WBC-022',
    title: 'Review 治理',
    section: '质量治理',
    templates: personalAndManagement,
    value: '4 项',
    caption: '当前待复核问题',
    rows: [
      { label: '待整改', value: '2 项' },
      { label: '待独立复核', value: '2 项' },
    ],
    target: 'M06-04',
  },
  {
    id: 'WBC-023',
    title: '投产周日历',
    section: '版本与生产',
    templates: systemAndMixed,
    value: '2 个',
    caption: '候选投产窗口',
    rows: [
      { label: '周一 · 程序定版', value: '计划' },
      { label: '周三 · 测试及 ITSM', value: '待核验' },
      { label: '周五 · 投产验证', value: '候选' },
    ],
    target: 'M07-02',
  },
  {
    id: 'WBC-024',
    title: '定版考核',
    section: '版本与生产',
    templates: systemAndMixed,
    value: '待核验',
    caption: '考核认定与预测独立',
    rows: [
      { label: '程序定版', value: '候选达标' },
      { label: '材料定版', value: '待核验' },
      { label: '测试定版', value: '待核验' },
    ],
    target: 'M09-04',
  },
  {
    id: 'WBC-025',
    title: '生产事件态势',
    section: '版本与生产',
    templates: systemAndMixed,
    value: '2 项',
    caption: '本周期示例事件',
    rows: [
      { label: '已恢复', value: '1 项' },
      { label: '应急响应中', value: '1 项' },
    ],
    target: 'M08-01',
    tone: 'risk',
  },
  {
    id: 'WBC-026',
    title: '根因及重复维护',
    section: '版本与生产',
    templates: systemAndMixed,
    value: '1 项',
    caption: '待独立根因确认',
    rows: [
      { label: '重复维护关联', value: '待分析' },
      { label: '永久修复需求', value: '跟踪中' },
    ],
    target: 'M08-02',
  },
  {
    id: 'WBC-027',
    title: '临时措施及期限',
    section: '版本与生产',
    templates: systemAndMixed,
    value: '2 项',
    caption: '待验证的临时措施',
    rows: [
      { label: '措施 A · 恢复期限', value: '12-23' },
      { label: '措施 B · 实际值', value: '待核验' },
    ],
    target: 'M08-03',
    tone: 'risk',
  },
  {
    id: 'WBC-028',
    title: '多系统综合对比',
    section: '管理分析',
    templates: ['mixed'],
    value: '3 个',
    caption: '当前示例授权系统',
    rows: [
      { label: '应用系统 A', value: '70%', progress: 70 },
      { label: '应用系统 B', value: '55%', progress: 55 },
      { label: '应用系统 C', value: '80%', progress: 80 },
    ],
    target: 'M09-01',
  },
  {
    id: 'WBC-029',
    title: '共享风险影响',
    section: '管理分析',
    templates: systemAndMixed,
    value: '2 项',
    caption: '根因及影响分别展示',
    rows: [
      { label: '共享组件变更', value: '2 系统' },
      { label: '外部联调依赖', value: '1 系统' },
    ],
    target: 'risk',
    tone: 'risk',
  },
  {
    id: 'WBC-030',
    title: 'AI 管理摘要',
    section: '管理分析',
    templates: systemAndMixed,
    value: '待确认',
    caption: '示例管理摘要，推断待人工核验',
    rows: [
      { label: '事实', value: '存在待复核事项' },
      { label: '候选建议', value: '关注跨系统依赖' },
    ],
    target: 'M09-06',
  },
  {
    id: 'WBC-031',
    title: '管理报告',
    section: '管理分析',
    templates: systemAndMixed,
    value: '2 份',
    caption: '本期示例报告',
    rows: [
      { label: '研发交付周报', value: '草稿' },
      { label: '质量治理报告', value: '待审核' },
    ],
    target: 'M09-06',
  },
  {
    id: 'WBC-032',
    title: '数据可信度',
    section: '管理分析',
    templates: all,
    value: '模拟',
    caption: '冻结示例快照，来源待真实核验',
    rows: [
      { label: '数据时效', value: '2026-12-19 09:00' },
      { label: '数据完整性', value: '原型模拟' },
      { label: '未知事实', value: '待核验' },
    ],
    target: 'M10-08',
  },
]

export const todayActions: Record<WorkbenchTemplate, TodayAction[]> = {
  personal: [
    {
      id: 'D-T01',
      type: '任务',
      title: '完成需求范围分析',
      scope: '应用系统 A',
      deadline: '今日 11:30',
      status: '待处理',
      target: 'M03-01',
    },
    {
      id: 'D-Q01',
      type: '质量',
      title: '补充技术设计检查证据',
      scope: '应用系统 A',
      deadline: '今日 16:00',
      status: '待处理',
      target: 'M05-01',
    },
    {
      id: 'D-R01',
      type: '需求疑问',
      title: '确认接口字段边界',
      scope: '应用系统 B',
      deadline: '今日 17:00',
      status: '处理中',
      target: 'M02-02',
    },
    {
      id: 'D-H01',
      type: '工作量',
      title: '确认本周实际投入',
      scope: '个人事项',
      deadline: '本周五',
      status: '等待',
      target: 'M03-04',
    },
  ],
  system: [
    {
      id: 'D-S01',
      type: '交付',
      title: '核验跨系统依赖影响',
      scope: '当前应用系统',
      deadline: '今日 14:00',
      status: '逾期',
      target: 'M02-05',
    },
    {
      id: 'D-S02',
      type: '质量门禁',
      title: '复核测试覆盖阻断',
      scope: '当前应用系统',
      deadline: '今日 16:00',
      status: '待处理',
      target: 'M05-02',
    },
    {
      id: 'D-S03',
      type: '投产',
      title: '确认本周候选窗口',
      scope: '当前应用系统',
      deadline: '今日 17:00',
      status: '待处理',
      target: 'M07-02',
    },
  ],
  team: [
    {
      id: 'D-C01',
      type: '人员容量',
      title: '确认周三联调容量缺口',
      scope: '示例研发团队',
      deadline: '今日 11:00',
      status: '逾期',
      target: 'M04-02',
    },
    {
      id: 'D-C02',
      type: '资源协调',
      title: '复核候选调配与交接',
      scope: '示例研发团队',
      deadline: '今日 15:00',
      status: '待处理',
      target: 'M04-04',
    },
    {
      id: 'D-C03',
      type: '培养',
      title: '确认模块主备培养进度',
      scope: '示例研发团队',
      deadline: '本周五',
      status: '处理中',
      target: 'M04-05',
    },
  ],
  mixed: [
    {
      id: 'D-M01',
      type: '共享风险',
      title: '核验共享组件变更影响',
      scope: '应用系统 A / B',
      deadline: '今日 10:00',
      status: '逾期',
      target: 'M02-05',
    },
    {
      id: 'D-M02',
      type: '生产治理',
      title: '跟踪重复维护根因',
      scope: '应用系统 B',
      deadline: '今日 16:00',
      status: '处理中',
      target: 'M08-02',
    },
    {
      id: 'D-M03',
      type: '管理报告',
      title: '核对综合交付报告数据',
      scope: '示例混合空间',
      deadline: '本周五',
      status: '待处理',
      target: 'M09-06',
    },
  ],
}

export const quickLinks: Record<WorkbenchTemplate, { title: string; target: MenuId }[]> = {
  personal: [
    { title: '我的任务', target: 'M03-01' },
    { title: '研发看板', target: 'M03-02' },
    { title: '周计划', target: 'M03-03' },
    { title: '投入登记', target: 'M03-04' },
  ],
  system: [
    { title: '需求列表', target: 'M02-01' },
    { title: '门禁监控', target: 'M05-02' },
    { title: '投产日历', target: 'M07-02' },
    { title: '管理报告', target: 'M09-06' },
  ],
  team: [
    { title: '团队成员', target: 'M04-01' },
    { title: '人员容量', target: 'M04-02' },
    { title: '资源协调', target: 'M04-04' },
    { title: '培养计划', target: 'M04-05' },
  ],
  mixed: [
    { title: '研发交付', target: 'M09-01' },
    { title: '质量分析', target: 'M09-03' },
    { title: '生产稳定性', target: 'M09-05' },
    { title: '管理报告', target: 'M09-06' },
  ],
}

export const sections: readonly WidgetSection[] = [
  '个人工作',
  '交付与计划',
  '团队与资源',
  '质量治理',
  '版本与生产',
  '管理分析',
]
