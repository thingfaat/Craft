import { expect, it } from 'vitest'
import { checkHealth } from './health'

it('仅在服务明确返回 UP 时显示就绪', async () => {
  expect(await checkHealth(async () => Response.json({ status: 'UP' }))).toBe(true)
  expect(await checkHealth(async () => Response.json({}))).toBe(false)
})

it('拒绝将 HTTP 错误识别为成功', async () => {
  await expect(
    checkHealth(async () => Response.json({ status: 'UP' }, { status: 503 })),
  ).rejects.toThrow()
})
