import { reactive, type Ref } from 'vue'
import { onUnmounted } from 'vue'

export interface UnsavedEntry {
  key: string
  label: string
  dirty: Ref<boolean>
  save: () => boolean
  discard: () => void
}

const entries = new Map<string, UnsavedEntry>()

export const guardState = reactive<{
  open: boolean
  labels: string[]
  pendingTo: string | null
  pendingAction: (() => void) | null
}>({
  open: false,
  labels: [],
  pendingTo: null,
  pendingAction: null,
})

let bypassNext = false

export function hasUnsaved(): boolean {
  return [...entries.values()].some((e) => e.dirty.value)
}

export function dirtyEntries(): UnsavedEntry[] {
  return [...entries.values()].filter((e) => e.dirty.value)
}

export function useUnsaved(
  key: string,
  label: string,
  dirty: Ref<boolean>,
  save: () => boolean,
  discard: () => void,
) {
  entries.set(key, { key, label, dirty, save, discard })
  onUnmounted(() => {
    entries.delete(key)
  })
}

export function openGuardPrompt(target: { to?: string; action?: () => void }): void {
  const dirty = dirtyEntries()
  if (!dirty.length) {
    target.action?.()
    return
  }
  guardState.open = true
  guardState.labels = dirty.map((e) => e.label)
  guardState.pendingTo = target.to ?? null
  guardState.pendingAction = target.action ?? null
}

export function cancelGuardPrompt() {
  guardState.open = false
  guardState.labels = []
  guardState.pendingTo = null
  guardState.pendingAction = null
}

export function discardAndProceed(routerPush: (to: string) => void) {
  for (const e of dirtyEntries()) {
    e.discard()
    e.dirty.value = false
  }
  const to = guardState.pendingTo
  const action = guardState.pendingAction
  cancelGuardPrompt()
  if (to) {
    allowNextNavigation()
    routerPush(to)
  }
  action?.()
}

export function saveAndProceed(routerPush: (to: string) => void): boolean {
  const dirty = dirtyEntries()
  let allSaved = true
  for (const e of dirty) {
    const ok = e.save()
    if (ok) e.dirty.value = false
    else allSaved = false
  }
  if (!allSaved) return false
  const to = guardState.pendingTo
  const action = guardState.pendingAction
  cancelGuardPrompt()
  if (to) {
    allowNextNavigation()
    routerPush(to)
  }
  action?.()
  return true
}

export function consumeBypass(): boolean {
  if (bypassNext) {
    bypassNext = false
    return true
  }
  return false
}

export function allowNextNavigation() {
  bypassNext = true
}
