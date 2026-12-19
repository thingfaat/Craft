import { QueryClient } from '@tanstack/vue-query'

export function createQueries() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })
}
export const queries = createQueries()
