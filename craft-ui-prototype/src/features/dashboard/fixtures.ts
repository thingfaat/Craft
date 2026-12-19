export const metrics = [
  {
    label: '进行中需求',
    value: '48',
    change: '+8',
    caption: '较上月',
    icon: 'requirements',
    color: 'blue',
  },
  {
    label: '已交付任务',
    value: '126',
    change: '+16.2%',
    caption: '较上月',
    icon: 'tasks',
    color: 'teal',
  },
  {
    label: '质量门禁通过率',
    value: '96.8%',
    change: '+2.4%',
    caption: '较上月',
    icon: 'quality',
    color: 'green',
  },
  {
    label: '待处理事项',
    value: '12',
    change: '4 项',
    caption: '今日到期',
    icon: 'pending',
    color: 'amber',
  },
] as const

export const trends = {
  本周: [12, 19, 15, 26, 21, 32, 28],
  近四周: [16, 22, 18, 30, 24, 37, 31, 43, 34, 48, 39, 52],
  近三月: [12, 17, 25, 21, 32, 38, 29, 41, 44, 39, 52, 58],
} as const
export type TrendPeriod = keyof typeof trends

export const team = [
  { initials: '林', name: '林晓', role: '产品负责人', color: '#d9e4ff', count: 8 },
  { initials: '陈', name: '陈宇', role: '研发工程师', color: '#d6ebe5', count: 12 },
  { initials: '周', name: '周宁', role: '质量工程师', color: '#f7e7cd', count: 6 },
  { initials: '徐', name: '徐然', role: '交付负责人', color: '#e8ddf5', count: 5 },
]
