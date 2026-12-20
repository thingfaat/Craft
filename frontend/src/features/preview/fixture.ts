import type { MenuId } from '../../router/verificationMenus'
import type { Space } from '../../stores/workspace'
export const profiles: Record<Space, string> = {
  personal: '个人工作台',
  mixed: '多系统工作台',
  bank: '系统负责人工作台',
  team: '团队工作台',
  settings: '系统设置',
}
export const titles = [
  '对账文件增加交易渠道字段',
  '优化批量转账结果查询',
  '补充日终清算异常处理说明',
  '调整账户明细导出格式',
  '核对跨系统报文规范',
  '完善交易流水索引',
  '补齐联调环境验证记录',
  '更新结算接口错误提示',
  '复核月末批处理窗口',
  '核验付款通知送达范围',
  '调整客户资料校验规则',
  '梳理系统依赖与变更范围',
]
export const states = ['进行中', '待处理', '待复核', '已完成']
export function samples(space: Space, id: MenuId) {
  return Array.from({ length: 36 }, (_, n) => ({
    id: n + 1,
    code: 'DEMO-' + String(n + 1).padStart(3, '0'),
    title: titles[n % titles.length] + (n >= 12 ? ' · 第' + (1 + Math.floor(n / 12)) + '期' : ''),
    system:
      space === 'bank'
        ? '核心业务系统'
        : space === 'team'
          ? '支付结算系统'
          : ['核心业务系统', '支付结算系统'][n % 2],
    owner: ['林澄', '陆远', '张宁'][n % 3],
    state: states[n % 4]!,
    date: '2026-12-' + String(19 + (n % 10)),
    source: id,
  }))
}
