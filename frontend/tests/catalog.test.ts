import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { menus } from '../src/router/verificationMenus'
it('菜单名称、层次、顺序与候选路径均来自 PD-02 和 DD-08.5-B', () => {
  const product = readFileSync('../docs/06-product/02-产品信息架构及菜单.md', 'utf8')
    .split('\n')
    .filter((l) => l.startsWith('| M'))
    .map((l) =>
      l
        .split('|')
        .slice(1, 5)
        .map((s) => s.trim()),
    )
  const routes = readFileSync(
    '../docs/08-detailed-design/12-前端及业务控制/DD-08.5-B-49项菜单及路由候选.csv',
    'utf8',
  )
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split(',').slice(0, 5))
  expect(new Set(menus.map((m) => m.id)).size).toBe(49)
  expect(menus.map((m) => [m.id, m.group, m.parent, m.name])).toEqual(product)
  expect(menus.map((m) => [m.id, m.name, m.group, 'menu.' + m.id, m.path])).toEqual(routes)
})
