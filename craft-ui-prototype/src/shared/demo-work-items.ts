// 本地模拟投影，可被原型页面独立引用。
export type WorkStatus = '进行中' | '已完成' | '待处理' | '需关注'
export interface WorkItem {
  id: string
  title: string
  category: string
  owner: string
  date: string
  status: WorkStatus
}
export const workItems: WorkItem[] = [
  {
    id: 'DEMO-108',
    title: '工作台交互探索',
    category: '需求管理',
    owner: '林晓',
    date: '12-19',
    status: '进行中',
  },
  {
    id: 'DEMO-107',
    title: '任务看板布局验证',
    category: '任务管理',
    owner: '陈宇',
    date: '12-19',
    status: '已完成',
  },
  {
    id: 'DEMO-106',
    title: '质量趋势视图',
    category: '质量管理',
    owner: '周宁',
    date: '12-20',
    status: '待处理',
  },
  {
    id: 'DEMO-105',
    title: '版本回归清单',
    category: '版本投产',
    owner: '徐然',
    date: '12-21',
    status: '需关注',
  },
  {
    id: 'DEMO-104',
    title: '团队容量视图',
    category: '团队与资源',
    owner: '陈宇',
    date: '12-22',
    status: '进行中',
  },
  {
    id: 'DEMO-103',
    title: '交付报告样式',
    category: '统计与报告',
    owner: '林晓',
    date: '12-22',
    status: '已完成',
  },
  {
    id: 'DEMO-102',
    title: '变更记录表格示例',
    category: '需求管理',
    owner: '周宁',
    date: '12-23',
    status: '待处理',
  },
  {
    id: 'DEMO-101',
    title: '移动端导航走查',
    category: '任务管理',
    owner: '徐然',
    date: '12-24',
    status: '已完成',
  },
]
