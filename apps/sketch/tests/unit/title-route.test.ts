import type { AnyFn } from '../mock-types.ts'
import type * as RunnerModule from '../../server/chats/runner.ts'
import type * as StoreModule from '../../server/chats/store.ts'
import type { SketchAgent } from '../../server/agent/agent.ts'
import type { ChatQuery } from '../../server/agent/sdk.ts'
import type { Hono } from 'hono'

import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { fakeFiles, fakeLint, fakePreview } from './runner-ports.ts'

let root: string
let app: Hono
let runner: RunnerModule.Runner
let store: StoreModule.ChatStore
let release: () => void

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-title-route-'))
  vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
  vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
  vi.resetModules()
  const paths = await import('../../server/paths.ts')
  const { createApi } = await import('../../server/http/app.ts')
  const { Runner } = await import('../../server/chats/runner.ts')
  const { ChatStore } = await import('../../server/chats/store.ts')
  const { MetricsStore } = await import('../../server/metrics/store.ts')
  const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  const agent = {
    open() {
      return {
        firstUuid: '00000000-0000-4000-8000-000000000001',
        push: vi.fn<() => string>(() => 'steer-uuid'),
        close: vi.fn<AnyFn>().mockResolvedValue(undefined),
        interrupt: vi.fn<() => Promise<void>>(async () => release()),
        async *messages() {
          await gate
          yield {
            type: 'result',
            subtype: 'success',
            num_turns: 1,
            usage: { input_tokens: 10, output_tokens: 5 },
          }
        },
      } as unknown as ChatQuery
    },
  } as unknown as SketchAgent
  store = new ChatStore(join(paths.STATE_DIR, 'chats'))
  store.create({ id: 'chat', model: 'fake-1', createdAt: 0 })
  const metrics = new MetricsStore(join(paths.STATE_DIR, 'metrics'))
  metrics.record('chat', {
    kind: 'created',
    sessionId: 'chat',
    model: 'fake-1',
    at: 0,
  })
  runner = new Runner({
    files: fakeFiles(),
    lint: fakeLint(),
    preview: fakePreview(true),
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => agent,
    previewOrigin: '',
  })
  app = createApi({
    runner,
    store,
    metrics,
    models: {
      default: 'fake-1',
      models: [{ id: 'fake-1', vision: false, efforts: [] }],
    },
    previewOrigin: '',
    shotsDir: () => join(root, 'shots'),
  })
  await mkdir(paths.demoDir('chat'), { recursive: true })
})

afterEach(async () => {
  release?.()
  await runner?.close()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

function put(title: unknown) {
  return app.request('/api/sessions/chat/title', {
    method: 'PUT',
    body: JSON.stringify({ title }),
  })
}

async function summary() {
  return (await (await app.request('/api/sessions')).json())[0]
}

test('custom title survives a later first send; rename while running emits no event', async () => {
  const response = await put('  Custom\n title  ')
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({
    title: 'Custom title',
    lastRunAt: null,
  })
  expect(await summary()).toMatchObject({ title: 'Custom title' })
  await runner.send('chat', '## **Generated** title')
  expect(store.get('chat')?.title).toBe('Generated title')
  expect(await summary()).toMatchObject({
    title: 'Custom title',
    lastRunAt: expect.any(Number),
  })
  const events = store.events('chat')
  const lastRunAt = store.get('chat')?.lastRunAt
  expect(runner.running('chat')).toBe(true)
  expect((await put('Changed during run')).status).toBe(200)
  expect(store.events('chat')).toEqual(events)
  expect(store.get('chat')?.lastRunAt).toBe(lastRunAt)
  expect(await summary()).toMatchObject({ title: 'Changed during run' })
})

test.each([null, '', ' \n\t '])(
  'clearing with %j shows the cleaned stored title',
  async (title) => {
    store.update('chat', { title: '# **Generated** title' })
    await put('Override')
    const response = await put(title)
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      title: 'Generated title',
      lastRunAt: null,
    })
    expect(store.get('chat')?.customTitle).toBeNull()
  },
)

test('custom titles are plain text, collapsed and cut to 80 code points', async () => {
  const title = '**فارسی🙂**'.repeat(15)
  const response = await put(title)
  expect(await response.json()).toMatchObject({
    title: Array.from(title).slice(0, 80).join(''),
  })
})

test('invalid bodies and malformed JSON return invalid_body without changing the title', async () => {
  await put('Keep')
  for (const body of [
    {},
    { title: 1 },
    { title: false },
    { title: 'a'.repeat(201) },
    '{',
  ]) {
    const response = await app.request('/api/sessions/chat/title', {
      method: 'PUT',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'invalid_body' })
  }
  expect(store.get('chat')?.customTitle).toBe('Keep')
})

test('unknown session uses the existing 404 guard', async () => {
  const response = await app.request('/api/sessions/unknown/title', {
    method: 'PUT',
    body: JSON.stringify({ title: 'Unknown' }),
  })
  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({ error: 'not_found' })
})

test('lastRunAt starts null and updates for each started turn', async () => {
  expect(await summary()).toMatchObject({ lastRunAt: null })
  await runner.send('chat', 'First')
  expect(await summary()).toMatchObject({ lastRunAt: expect.any(Number) })
  release()
  await runner.idle('chat')
  store.update('chat', { lastRunAt: 1 })
  await runner.send('chat', 'Second')
  expect(store.get('chat')?.lastRunAt).toBeGreaterThan(1)
  await runner.idle('chat')
})
