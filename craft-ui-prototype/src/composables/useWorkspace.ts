import { computed, ref } from 'vue'
import type { MenuId } from '@/shared/menus'
import { workspaces, type WorkspaceId } from '@/shared/workspaces'

export function useWorkspace() {
  const activeId = ref<MenuId>('M01')
  const spaceId = ref<WorkspaceId>('personal')
  const space = computed(
    () => workspaces.find((item) => item.id === spaceId.value) ?? workspaces[0],
  )
  const settings = computed(() => activeId.value.startsWith('M10-'))
  const businessLocations = ref<Partial<Record<WorkspaceId, MenuId>>>({})

  function navigate(id: MenuId) {
    if (!settings.value) businessLocations.value[spaceId.value] = activeId.value
    activeId.value = id
    if (!id.startsWith('M10-')) businessLocations.value[spaceId.value] = id
  }

  function changeSpace(id: WorkspaceId) {
    if (id === spaceId.value && !settings.value) return
    if (!settings.value) businessLocations.value[spaceId.value] = activeId.value
    spaceId.value = id
    activeId.value = businessLocations.value[id] ?? 'M01'
  }

  function returnToWorkspace() {
    navigate(businessLocations.value[spaceId.value] ?? 'M01')
  }

  return { activeId, space, settings, navigate, changeSpace, returnToWorkspace }
}
