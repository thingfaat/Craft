import { expect, it } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { registerWorkspace } from '../src/router/workspace'
import { menus } from '../src/router/verificationMenus'

it('新工作空间和既有验证入口共享路由，设置路径无冲突', async () => {
  const router = createRouter({ history: createMemoryHistory(), routes: [] })
  registerWorkspace(router)
  const routes = router.getRoutes()
  const pages = routes.filter((r) => r.name && !r.meta.menu)
  expect(pages).toHaveLength(19)
  for (const record of pages) {
    const resolved = router.resolve({
      name: record.name,
      params: record.path.includes(':id') ? { id: 'sample' } : {},
    })
    expect(router.resolve(resolved.fullPath).name).toBe(record.name)
    await router.push(resolved.fullPath)
    expect(router.currentRoute.value.name).toBe(record.name)
    expect(resolved.matched).toHaveLength(2)
  }
  expect(router.resolve('/settings/workflow').name).toBe('settings')
  for (const menu of menus) {
    expect(router.resolve(menu.path.replace(':spaceKey', 'personal')).meta.menu).toBe(menu.id)
  }
  await router.push('/requirements/REQ-2026-001')
  expect(router.currentRoute.value.name).toBe('requirement-detail')
  await router.push('/versions/V1.2.0')
  expect(router.currentRoute.value.name).toBe('version-detail')
  await router.push('/w/invalid/m/M01')
  expect(router.currentRoute.value.name).toBe('overview')
}, 15000)
