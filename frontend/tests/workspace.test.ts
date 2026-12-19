import { expect, it } from 'vitest'
import { createPinia } from 'pinia'
import { useWorkspace, target } from '../src/stores/workspace'
it('同菜单复用、跨空间隔离、按最近激活返回', () => {
  const nav = useWorkspace(createPinia())
  nav.activate('personal', 'M02-01')
  nav.tab.filter = 'abc'
  nav.tab.stack.push(1, 2)
  nav.activate('bank', 'M02-01')
  expect(nav.tab.stack).toEqual([])
  nav.activate('personal', 'M03-01')
  nav.activate('personal', 'M02-01')
  expect(nav.tab.stack).toEqual([1, 2])
  expect(nav.tab.filter).toBe('abc')
  expect(nav.current.tabs).toHaveLength(3)
  expect(nav.close('one', 'M02-01')).toBe('M03-01')
  nav.tab.pinned = true
  nav.close('all', nav.tab.id)
  expect(nav.current.tabs).toHaveLength(2)
  nav.clear()
  expect(nav.current.tabs).toHaveLength(1)
  expect(() => target('personal', 'M10-01')).toThrow()
})
