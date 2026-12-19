import { expect, it, vi } from 'vitest'
import { createQueries } from '../app/query'
import { exactNumber, transport, queryKey } from './http'
import { sessionBoundary } from './session'
const path = '/api/v1/probe'
const command = { body: '{"version":"9007199254740993"}', csrf: 'fixture', idempotencyKey: 'one' }
const decode = (v: unknown) => v
it('同源会话、CSRF、幂等键和精度，202 仅代表受理', async () => {
  const request = vi.fn(async () => Response.json('9007199254740993', { status: 202 }))
  const send = transport(request, sessionBoundary(createQueries()))
  expect(await send(path, exactNumber, command)).toMatchObject({
    state: 'accepted',
    data: '9007199254740993',
  })
  expect(request).toHaveBeenCalledWith(
    path,
    expect.objectContaining({
      credentials: 'same-origin',
      method: 'POST',
      body: command.body,
      headers: expect.objectContaining({ 'X-CSRF-Token': 'fixture', 'Idempotency-Key': 'one' }),
    }),
  )
  expect(() => exactNumber(1.3)).toThrow()
  await expect(send('//example.invalid', decode)).rejects.toThrow()
  await expect(send(path, decode, { ...command, csrf: '' })).rejects.toThrow()
  expect(request).toHaveBeenCalledTimes(1)
})
it.each([
  [401, 'authenticate'],
  [403, 'denied'],
  [404, 'missing'],
  [409, 'conflict'],
  [422, 'blocked'],
  [429, 'limited'],
  [500, 'unknown'],
  [503, 'unknown'],
] as const)('安全处理 %i 且不重放', async (status, outcome) => {
  const cache = createQueries()
  const session = sessionBoundary(cache)
  cache.setQueryData(['private'], 1)
  const request = vi.fn(async () => new Response('internal', { status }))
  await expect(transport(request, session)(path, decode, command)).rejects.toMatchObject({
    outcome,
    message: outcome,
  })
  expect(cache.getQueryData(['private'])).toBe(status === 401 || status === 403 ? undefined : 1)
  expect(request).toHaveBeenCalledTimes(1)
})
it('会话切换后丢弃晚到响应，按空间隔离缓存', async () => {
  const scope = { subject: 'a', generation: '1', space: 'one', purpose: 'list', snapshot: 'now' }
  expect(queryKey(scope)).not.toEqual(queryKey({ ...scope, space: 'two' }))
  const session = sessionBoundary(createQueries())
  const pending = transport(async () => Response.json({}), session)(path, decode)
  session.invalidate(401)
  await expect(pending).rejects.toMatchObject({ outcome: 'stale' })
})
it('断网后不重发', async () => {
  const request = vi.fn(async () => {
    throw new Error()
  })
  await expect(
    transport(request, sessionBoundary(createQueries()))(path, decode, command),
  ).rejects.toMatchObject({ outcome: 'unknown' })
  expect(request).toHaveBeenCalledTimes(1)
})
