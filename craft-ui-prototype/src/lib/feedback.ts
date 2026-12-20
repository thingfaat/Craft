import { toast } from 'vue-sonner'
import type { Res } from '@/stores/craft'

export function report(res: Res): boolean {
  if (res.ok) toast.success(res.message)
  else toast.error(res.message)
  return res.ok
}
