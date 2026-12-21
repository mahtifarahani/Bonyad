import type { ChatEvent } from '../../shared/protocol.ts'

import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test } from 'vitest'

import { chatDir } from '../../server/paths.ts'
import { startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
const post = (path: string, body: unknown) =>
  fetch(server.origin + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
const events = async (id: string) =>
  (await readFile(join(chatDir(id), 'events.ndjson'), 'utf8'))
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as ChatEvent)
const end = async (id: string, turn: number) =>
  (await events(id)).find((e) => e.type === 'turn_end' && e.turn === turn)
const meta = async (id: string) =>
  JSON.parse(await readFile(join(chatDir(id), 'meta.json'), 'utf8'))

beforeAll(async () => {
  server = await startSketch({
    port: 6066,
    previewPort: 6067,
    fakeModelPort: 6068,
    env: { SKETCH_STALL_MS: '8000', SKETCH_MAX_ACTIVE: '1' },
  })
})
afterAll(async () => {
  await server?.stop()
})

test('a gateway stall becomes a visible model error, frees the slot, and permits a new send', async () => {
  const stalled = (await (await post('/api/sessions', {})).json()).id as string
  const queued = (await (await post('/api/sessions', {})).json()).id as string
  expect(
    (await post(`/api/sessions/${stalled}/messages`, { text: 'STALL_FOREVER' }))
      .status,
  ).toBe(202)
  expect(
    (
      await post(`/api/sessions/${queued}/messages`, {
        text: 'plain reply after the slot frees',
      })
    ).status,
  ).toBe(202)
  await expect
    .poll(() => end(stalled, 1), { timeout: 25000 })
    .toMatchObject({
      stopReason: 'error',
      error: 'Model stalled: no SDK progress for 8000 ms',
    })
  expect((await meta(stalled)).queueHeld).not.toBe(true)
  expect((await events(queued)).some((e) => e.type === 'waiting')).toBe(true)
  await expect
    .poll(() => end(queued, 1), { timeout: 20000 })
    .toMatchObject({ stopReason: 'end_turn' })
  expect(
    (
      await post(`/api/sessions/${stalled}/messages`, {
        text: 'recover with a plain reply',
      })
    ).status,
  ).toBe(202)
  await expect
    .poll(() => end(stalled, 2), { timeout: 20000 })
    .toMatchObject({ stopReason: 'end_turn' })
})
