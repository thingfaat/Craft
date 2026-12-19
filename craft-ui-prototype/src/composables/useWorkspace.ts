import { computed, ref } from 'vue'
import { menuById, type MenuId } from '@/shared/menus'
export function useWorkspace() {
  const activeId = ref<MenuId>('M01')
  const tabs = ref<MenuId[]>(['M01'])
  const space = ref('个人工作空间')
  const active = computed(() => menuById(activeId.value)!)
  const tabMenus = computed(() => tabs.value.map((id) => menuById(id)!))
  function navigate(id: MenuId) {
    if (!tabs.value.includes(id)) tabs.value.push(id)
    activeId.value = id
  }
  function close(id: MenuId) {
    if (id === 'M01') return
    const index = tabs.value.indexOf(id)
    if (index < 0) return
    tabs.value.splice(index, 1)
    if (activeId.value === id) activeId.value = tabs.value[Math.max(0, index - 1)] ?? 'M01'
  }
  function changeSpace(name: string) {
    if (name === space.value) return
    space.value = name
    tabs.value = ['M01']
    activeId.value = 'M01'
  }
  return { activeId, tabs, active, tabMenus, space, navigate, close, changeSpace }
}
