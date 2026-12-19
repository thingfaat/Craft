// 原型空间与职责样例。仅用于本地演示工作台模板匹配。
export const workspaces = [
  {
    id: 'personal',
    name: '个人工作空间',
    template: 'personal',
    role: '研发协作人员',
    description: '跨示例系统的个人任务、质量与计划',
  },
  {
    id: 'system',
    name: '示例应用系统',
    template: 'system',
    role: '系统负责人',
    description: '当前应用系统的交付、质量及生产治理',
  },
  {
    id: 'team',
    name: '研发团队空间',
    template: 'team',
    role: '团队负责人',
    description: '示例团队的人员容量、能力与资源协调',
  },
  {
    id: 'mixed',
    name: '混合工作空间',
    template: 'mixed',
    role: '多系统负责人',
    description: '示例系统之间的授权聚合与交付对比',
  },
] as const

export type Workspace = (typeof workspaces)[number]
export type WorkspaceId = Workspace['id']
export type WorkbenchTemplate = Workspace['template']
