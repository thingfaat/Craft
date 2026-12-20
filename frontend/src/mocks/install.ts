import type { App } from 'vue'
import type { Pinia } from 'pinia'
import { workspaceKey } from '@/composables/useWorkspaceData'
import { STORAGE_KEY, useMockWorkspace } from './workspace'

export function installWorkspace(app: App, pinia: Pinia) {
  const store = useMockWorkspace(pinia)
  store.recomputeGates()
  store.$subscribe(
    (_mutation, state) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    },
    { detached: true },
  )
  app.provide(workspaceKey, store)
}
