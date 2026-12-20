import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useMockWorkspace } from '../src/mocks/workspace'

beforeEach(() => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    removeItem: (key: string) => entries.delete(key),
  })
  setActivePinia(createPinia())
})

afterEach(() => vi.unstubAllGlobals())

it('迁入的合成需求与版本仍从同一份状态读取', () => {
  const store = useMockWorkspace()
  store.recomputeGates()
  expect(store.requirements.some((r) => r.id === 'REQ-2026-001')).toBe(true)
  const version = store.versions.find((v) => v.id === 'V1.2.0')!
  expect(store.versionReady(version)).toBe(false)
  expect(store.versionBlockers(version).length).toBeGreaterThan(0)
})

it('阻断疑问或无权模拟角色均不得提交分析评审', () => {
  const store = useMockWorkspace()
  const req = store.requirements.find((r) => r.id === 'REQ-2026-001')!
  const initialStage = req.currentStage
  expect(store.submitAnalysisReview(req.id)).toMatchObject({
    ok: false,
    message: expect.stringContaining('阻断疑问'),
  })
  store.setActor('u-chen')
  expect(store.submitAnalysisReview(req.id)).toMatchObject({
    ok: false,
    message: expect.stringContaining('无权'),
  })
  expect(req.currentStage).toBe(initialStage)
})

it('重置合成数据并恢复默认模拟身份', () => {
  const store = useMockWorkspace()
  store.setActor('u-chen')
  expect(store.actorId).toBe('u-chen')
  store.resetDemo()
  expect(store.actorId).toBe('u-lin')
  expect(store.requirements.some((r) => r.id === 'REQ-2026-001')).toBe(true)
})
