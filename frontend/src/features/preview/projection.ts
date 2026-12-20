import { reactive } from 'vue'
import type { Space } from '../../stores/workspace'
import type { MenuId } from '../../router/verificationMenus'

// 仅供本机验收的场景选择，不作为正式身份或会话凭据。
const modes = reactive(new Map<string, string>())
export function simulatedProjection(space: Space, id: MenuId) {
  const key = space + ':' + id
  return {
    get: () => modes.get(key) ?? '读写',
    set: (value: string) => {
      modes.set(key, value)
    },
  }
}
export function resetSimulation() {
  modes.clear()
}
