import { defineStore } from 'pinia'
import { ref, watchEffect } from 'vue'
export const usePreferences = defineStore('preferences', () => {
  const compact = ref(false),
    teal = ref(false),
    accordion = ref(false)
  watchEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.dataset.density = compact.value ? 'compact' : 'standard'
    document.documentElement.dataset.theme = teal.value ? 'teal' : 'blue'
  })
  return { compact, teal, accordion }
})
