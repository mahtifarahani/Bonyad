import type * as PathsModule from '../../server/paths.ts'
import type * as AskUserModule from '../../server/tools/ask-user.ts'
import type * as StoreModule from '../../server/chats/store.ts'
import type { Runner } from '../../server/chats/runner.ts'
import type { ChatEventBody } from '../../shared/protocol.ts'
import type { Hono } from 'hono'

import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { fakePreview } from './runner-ports.ts'

let root: string
let app: Hono
let runner: Runner
let broker: AskUserModule.QuestionBroker
let paths: typeof PathsModule
let store: StoreModule.ChatStore
let emitted: ChatEventBody[]

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-operation-routes-'))
  vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
  vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
  vi.resetModules()
  const { createApi } = await import('../../server/http/app.ts')
  const { Runner } = await import('../../server/chats/runner.ts')
  const { ChatStore } = await import('../../server/chats/store.ts')
  const { MetricsStore } = await import('../../server/metrics/store.ts')
  const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
  paths = await import('../../server/paths.ts')
  store = new ChatStore(join(root, 'state/chats'))
  for (const id of ['chat', 'other'])
    store.create({ id, model: 'fake', createdAt: 0 })
  const metrics = new MetricsStore(join(root, 'state/metrics'))
  metrics.record('chat', {
    kind: 'created',
    sessionId: 'chat',
    model: 'fake',
    at: 0,
  })
  emitted = []
  broker = new QuestionBroker({ emit: (_id, body) => emitted.push(body) })
  runner = new Runner({
    preview: fakePreview(),
    store,
    metrics,
    questions: broker,
    agent: () => {
      throw new Error('No model calls in route tests')
    },
    previewOrigin: '',
  })
  app = createApi({
    runner,
    store,
    metrics,
    models: {
      default: 'fake',
      models: [{ id: 'fake', vision: false, efforts: [] }],
    },
    previewOrigin: '',
    shotsDir: () => join(root, 'shots'),
  })
})

afterEach(async () => {
  await runner?.close()
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

function post(id: string, action: string, body: unknown) {
  return app.request(`/api/sessions/${id}/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('before returns only the chosen turn, or null when off or no earlier snapshot exists', async () => {
  for (const on of [false, true]) {
    const response = await post('chat', 'before', { on })
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ turn: null })
  }
  await mkdir(paths.snapshotDir('chat', 1), { recursive: true })
  await writeFile(join(paths.snapshotDir('chat', 1), 'example.tsx'), 'original')
  store.update('chat', { turns: 2 })
  const response = await post('chat', 'before', { on: true })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ turn: 1 })
  expect(
    await readFile(join(root, 'demos/chat.before/example.tsx'), 'utf8'),
  ).toBe('original')
  expect(await (await post('chat', 'before', { on: false })).json()).toEqual({
    turn: null,
  })
})

test.each([false, true])(
  'send preserves the 202 response for steered=%s',
  async (steered) => {
    vi.spyOn(runner, 'send').mockResolvedValue({ turn: 2, steered })
    const response = await post('chat', 'messages', { text: 'request' })
    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({ turn: 2, steered })
    expect(runner.send).toHaveBeenCalledWith('chat', { text: 'request' })
  },
)

test('approve returns only the saved summary path', async () => {
  await mkdir(paths.demoDir('chat'), { recursive: true })
  const response = await post('chat', 'approve', {})
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    summaryPath: join(paths.demoDir('chat'), 'summary.md'),
  })
  expect(
    await readFile(join(paths.demoDir('chat'), 'summary.md'), 'utf8'),
  ).toContain('# sketch summary')
})

test('answers remain chat-scoped, preserve free text and multi choices, and cannot be reused', async () => {
  const questions = [
    { question: '?', options: [{ label: 'A' }, { label: 'B' }] },
  ]
  const pending = broker.ask('chat', 1, questions, new AbortController().signal)
  const event = emitted.find((event) => event.type === 'question')
  if (event?.type !== 'question') throw new Error('Question was not emitted')
  const answers = { '?': ['A', 'B'], note: 'Custom text' }
  const foreign = await post('other', 'answer', { qid: event.qid, answers })
  expect(foreign.status).toBe(404)
  expect(await foreign.json()).toEqual({ error: 'not_found' })
  const response = await post('chat', 'answer', { qid: event.qid, answers })
  expect(response.status).toBe(204)
  expect(await response.text()).toBe('')
  expect(await pending).toEqual(answers)
  const stale = await post('chat', 'answer', { qid: event.qid, answers })
  expect(stale.status).toBe(404)
  expect(await stale.json()).toEqual({ error: 'not_found' })
})
