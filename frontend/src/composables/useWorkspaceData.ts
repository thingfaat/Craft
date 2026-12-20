import { inject, type InjectionKey } from 'vue'
import type { useMockWorkspace } from '@/mocks/workspace'

// 迁移期仅推导类型，页面不加载模拟实现。
export const workspaceKey: InjectionKey<ReturnType<typeof useMockWorkspace>> = Symbol('workspace')
export function useWorkspaceData() {
  const data = inject(workspaceKey)
  if (!data) throw new Error('未提供工作空间数据')
  return data
}
