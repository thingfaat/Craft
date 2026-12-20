import { toast } from 'vue-sonner'
import type { Res } from '@/types/workspace'

export function report(res: Res): boolean {
  if (res.ok) toast.success(res.message)
  else toast.error(res.message)
  return res.ok
}
