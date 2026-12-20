import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { menuById, type MenuId } from '../router/verificationMenus'

export const spaces = [
  { id: 'personal', name: '个人空间', home: 'M01' },
  { id: 'mixed', name: '混合空间', home: 'M01' },
  { id: 'bank', name: '核心业务系统', home: 'M01' },
  { id: 'team', name: '支付结算系统', home: 'M01' },
  { id: 'settings', name: '系统设置', home: 'M10-01' },
] as const
export type Space = (typeof spaces)[number]['id']
export const spaceById = (id: string) => spaces.find((s) => s.id === id)
export function target(space: Space, id: MenuId) {
  const menu = menuById(id)
  if (!menu || id.startsWith('M10') !== (space === 'settings')) throw new Error('无效空间')
  return menu.path.replace(':spaceKey', space)
}
function makeTab(id: MenuId, home: boolean) {
  return {
    id,
    pinned: home,
    stack: [] as number[],
    filter: '',
    status: '',
    page: 1,
    sort: '',
    scroll: 0,
    section: '概览',
    view: '',
    selection: [] as number[],
  }
}
function workspace(home: MenuId) {
  return { home, active: home, open: [] as string[], tabs: [makeTab(home, true)], recent: [home] }
}
export const useWorkspace = defineStore('workspace', () => {
  const space = ref<Space>('personal')
  const lastSpace = ref<Space>('personal')
  const single = ref(false)
  const collapsed = ref(false)
  const contexts = ref<Record<string, ReturnType<typeof workspace>>>({})
  const current = computed(() => contexts.value[space.value]!)
  const tab = computed(() => current.value.tabs.find((t) => t.id === current.value.active)!)
  function activate(key: Space, id: MenuId) {
    target(key, id)
    if (key !== 'settings') lastSpace.value = key
    space.value = key
    const ctx = (contexts.value[key] ??= workspace(spaceById(key)!.home))
    if (!ctx.tabs.some((t) => t.id === id)) ctx.tabs.push(makeTab(id, false))
    ctx.active = id
    ctx.recent = [id, ...ctx.recent.filter((i) => i !== id)]
    const group = id.slice(0, 3)
    if (!ctx.open.includes(group) && id !== 'M01') ctx.open.push(group)
  }
  function close(mode: 'one' | 'others' | 'all', id: MenuId) {
    const ctx = current.value
    ctx.tabs = ctx.tabs.filter(
      (t) => t.pinned || (mode === 'one' ? t.id !== id : mode === 'others' && t.id === id),
    )
    ctx.recent = ctx.recent.filter((i) => ctx.tabs.some((t) => t.id === i))
    ctx.active = ctx.recent[0] ?? ctx.home
    return ctx.active
  }
  function clear() {
    contexts.value = {}
    activate('personal', 'M01')
  }
  clear()
  return { space, lastSpace, single, collapsed, contexts, current, tab, activate, close, clear }
})
