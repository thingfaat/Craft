import { ref } from 'vue'
import type { QueryClient } from '@tanstack/vue-query'
export function sessionBoundary(cache: QueryClient) {
  const generation = ref(0)
  const reason = ref<401 | 403>()
  function invalidate(status: 401 | 403) {
    reason.value = status
    generation.value++
    cache.clear()
  }
  return { current: () => generation.value, reason, invalidate }
}
