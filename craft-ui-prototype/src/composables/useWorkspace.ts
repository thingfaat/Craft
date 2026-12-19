import { ref } from 'vue'
import type { MenuId } from '@/shared/menus'

export function useWorkspace() {
  const activeId = ref<MenuId>('M01')
  const space = ref('个人工作空间')

  function navigate(id: MenuId) {
    activeId.value = id
  }

  function changeSpace(name: string) {
    if (name === space.value) return
    space.value = name
    activeId.value = 'M01'
  }

  return { activeId, space, navigate, changeSpace }
}
