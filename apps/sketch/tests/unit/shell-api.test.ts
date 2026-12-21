import type { AnyFn } from '../mock-types.ts'
import { afterEach, expect, it, vi } from 'vitest'

import { api, request } from '../../src/lib/api'

afterEach(() => vi.unstubAllGlobals())

it('sends explicit verbs with the existing JSON bodies', async () => {
  const fetch = vi
    .fn<AnyFn>()
    .mockResolvedValue({ ok: true, status: 200, json: async () => [] })
  vi.stubGlobal('fetch', fetch)
  await api.sessions()
  expect(fetch).toHaveBeenLastCalledWith('/api/sessions', { method: 'GET' })
  for (const [action, verb] of [
    [api.check, 'check'],
    [api.cancel, 'cancel'],
    [api.approve, 'approve'],
  ] as const) {
    await action('a/b')
    expect(fetch).toHaveBeenLastCalledWith(`/api/sessions/a%2Fb/${verb}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    })
  }
  await request('/empty-post', undefined, 'POST')
  expect(fetch).toHaveBeenLastCalledWith('/api/empty-post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  })
})

it('preserves server error text and does not decode a 204 response', async () => {
  const json = vi.fn<AnyFn>()
  const fetch = vi
    .fn<AnyFn>()
    .mockResolvedValue({ ok: true, status: 204, json })
  vi.stubGlobal('fetch', fetch)
  expect(await api.cancel('a')).toBeUndefined()
  expect(json).not.toHaveBeenCalled()
  fetch.mockResolvedValue({
    ok: false,
    text: async () => 'unchanged server error',
  })
  await expect(api.sessions()).rejects.toThrow('unchanged server error')
})
