import type * as PathsModule from '../../server/paths.ts'
import type * as RunnerModule from '../../server/chats/runner.ts'
import type * as StoreModule from '../../server/chats/store.ts'
import type {
  ModelsResponse,
  SelectionRef,
  TrayItem,
} from '../../shared/protocol.ts'
import type { Hono } from 'hono'

import { existsSync } from 'node:fs'
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const selection: SelectionRef = {
  id: 's1',
  file: 'example.tsx',
  line: 1,
  col: 24,
  component: 'button',
  tag: 'button',
  label: 'Add',
  text: 'Add',
  snapshotTurn: 1,
}
const item: TrayItem = { n: 1, note: 'Change this', selection: [selection] }
const source = 'export default () => <button>Add</button>;\n'
let root: string
let paths: typeof PathsModule
let app: Hono
let runner: RunnerModule.Runner
let store: StoreModule.ChatStore

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-agreement-routes-'))
  vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
  vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
  vi.resetModules()
  paths = await import('../../server/paths.ts')
  const { createApi } = await import('../../server/http/app.ts')
  const { Runner } = await import('../../server/chats/runner.ts')
  const { ChatStore } = await import('../../server/chats/store.ts')
  const { MetricsStore } = await import('../../server/metrics/store.ts')
  const { QuestionBroker } = await import('../../server/tools/ask-user.ts')
  store = new ChatStore(join(paths.STATE_DIR, 'chats'))
  store.create({ id: 'chat', model: 'fake', createdAt: 0 })
  store.update('chat', { turns: 1 })
  const metrics = new MetricsStore(join(paths.STATE_DIR, 'metrics'))
  metrics.record('chat', {
    kind: 'created',
    sessionId: 'chat',
    model: 'fake',
    at: 0,
  })
  runner = new Runner({
    store,
    metrics,
    questions: new QuestionBroker({ emit() {} }),
    agent: () => {
      throw new Error('No model calls in route tests')
    },
    previewOrigin: '',
  })
  const models: ModelsResponse = {
    default: 'fake',
    models: [{ id: 'fake', vision: false, efforts: [] }],
  }
  app = createApi({
    runner,
    store,
    metrics,
    models,
    previewOrigin: '',
    shotsDir: () => join(root, 'shots'),
  })
  await mkdir(paths.demoDir('chat'), { recursive: true })
  await writeFile(join(paths.demoDir('chat'), 'example.tsx'), source)
})

afterEach(async () => {
  vi.restoreAllMocks()
  await runner?.close()
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

function request(route: string, body: unknown, method = 'POST') {
  return app.request(`/api/sessions/chat/${route}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

function edit(file = 'example.tsx', oldText = 'Add', newText = 'Create') {
  return request('text-edit', {
    selection: { ...selection, file },
    oldText,
    newText,
  })
}

test('tray defaults to empty and PUT persists validated items with 204', async () => {
  const empty = await app.request('/api/sessions/chat/tray')
  expect(empty.status).toBe(200)
  expect(await empty.json()).toEqual([])
  const put = await request('tray', { items: [item] }, 'PUT')
  expect(put.status).toBe(204)
  expect(await put.text()).toBe('')
  expect(await (await app.request('/api/sessions/chat/tray')).json()).toEqual([
    item,
  ])
  const loaded = new (await import('../../server/chats/store.ts')).ChatStore(
    join(paths.STATE_DIR, 'chats'),
  )
  await loaded.load()
  expect(loaded.get('chat')?.tray).toEqual([item])
})

test('tray rejects malformed items without replacing saved items', async () => {
  store.update('chat', { tray: [item] })
  for (const items of [
    [{ ...item, n: 0 }],
    [{ ...item, selection: [] }],
    [{ ...item, note: 'x'.repeat(2001) }],
  ]) {
    expect((await request('tray', { items }, 'PUT')).status).toBe(400)
    expect(store.get('chat')?.tray).toEqual([item])
  }
})

test('agreement routes use the existing unknown-session 404 guard', async () => {
  for (const [route, method, body] of [
    ['tray', 'GET', undefined],
    ['tray', 'PUT', { items: [] }],
    ['text-edit', 'POST', { selection, oldText: 'Add', newText: 'Create' }],
    ['before', 'POST', { on: true }],
  ] as const) {
    expect(
      (
        await app.request(`/api/sessions/unknown/${route}`, {
          method,
          ...(body ? { body: JSON.stringify(body) } : {}),
        })
      ).status,
    ).toBe(404)
  }
})

test('text edit returns 200, writes only the hit file and records a restorable manual turn', async () => {
  await writeFile(
    join(paths.demoDir('chat'), 'untouched.ts'),
    'export const keep = 1;',
  )
  const response = await edit()
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    patched: true,
    file: 'example.tsx',
    turn: 2,
  })
  expect(
    await readFile(join(paths.demoDir('chat'), 'example.tsx'), 'utf8'),
  ).toBe(source.replace('Add', 'Create'))
  expect(
    await readFile(join(paths.demoDir('chat'), 'untouched.ts'), 'utf8'),
  ).toBe('export const keep = 1;')
  expect(
    await readFile(join(paths.snapshotDir('chat', 2), 'example.tsx'), 'utf8'),
  ).toContain('Create')
  expect(store.get('chat')?.turns).toBe(2)
  expect(store.events('chat').at(-1)).toMatchObject({
    type: 'manual_edit',
    turn: 2,
    file: 'example.tsx',
    oldText: 'Add',
    newText: 'Create',
  })
  const restored = await request('restore', { turn: 2 })
  expect(restored.status).toBe(204)
})

test('text edit patches a config literal in a different file from the selected JSX', async () => {
  await writeFile(
    join(paths.demoDir('chat'), 'columns.ts'),
    "export const columns = [{ header: 'Title' }];\n",
  )
  const response = await request('text-edit', {
    selection: { ...selection, tag: 'th' },
    oldText: 'Title',
    newText: 'Name',
  })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    patched: true,
    file: 'columns.ts',
    turn: 2,
  })
  expect(
    await readFile(join(paths.demoDir('chat'), 'example.tsx'), 'utf8'),
  ).toBe(source)
  expect(
    await readFile(join(paths.demoDir('chat'), 'columns.ts'), 'utf8'),
  ).toContain("header: 'Name'")
})

test('text edit reports from_data or ambiguous without writing or creating a turn', async () => {
  let response = await edit('example.tsx', 'Missing')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ patched: false, reason: 'from_data' })
  await writeFile(
    join(paths.demoDir('chat'), 'example.tsx'),
    'export default () => <><button>Add</button><button>Add</button></>;\n',
  )
  response = await edit()
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ patched: false, reason: 'ambiguous' })
  expect(store.get('chat')?.turns).toBe(1)
  expect(store.events('chat')).toEqual([])
  expect(existsSync(paths.snapshotDir('chat', 2))).toBe(false)
})

test.each([
  '../outside.tsx',
  '/tmp/outside.tsx',
  'C:\\outside.tsx',
  'bad\0.tsx',
  '',
])('text edit rejects unsafe file %j with 400', async (file) => {
  expect((await edit(file)).status).toBe(400)
  expect(
    await readFile(join(paths.demoDir('chat'), 'example.tsx'), 'utf8'),
  ).toBe(source)
  expect(store.get('chat')?.turns).toBe(1)
})

test('text edit rejects a symlink escaping the demo', async () => {
  await writeFile(join(root, 'outside.tsx'), source)
  await symlink(
    join(root, 'outside.tsx'),
    join(paths.demoDir('chat'), 'escape.tsx'),
  )
  expect((await edit('escape.tsx')).status).toBe(400)
  expect(await readFile(join(root, 'outside.tsx'), 'utf8')).toBe(source)
})

test('text edit validates lengths and permits deleting a label', async () => {
  for (const [oldText, newText] of [
    ['', 'x'],
    ['x'.repeat(201), 'x'],
    ['Add', 'x'.repeat(201)],
  ])
    expect((await edit('example.tsx', oldText, newText)).status).toBe(400)
  const response = await edit('example.tsx', 'Add', '')
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ patched: true, turn: 2 })
})

test('text edit and before return 409 while running and leave files alone', async () => {
  vi.spyOn(runner, 'running').mockReturnValue(true)
  expect((await edit()).status).toBe(409)
  for (const on of [true, false])
    expect((await request('before', { on })).status).toBe(409)
  expect(
    await readFile(join(paths.demoDir('chat'), 'example.tsx'), 'utf8'),
  ).toBe(source)
  expect(store.get('chat')?.turns).toBe(1)
})

test('before returns the previous turn and off removes its copy', async () => {
  await mkdir(paths.snapshotDir('chat', 1), { recursive: true })
  await writeFile(join(paths.snapshotDir('chat', 1), 'example.tsx'), 'previous')
  store.update('chat', { turns: 2 })
  const on = await request('before', { on: true })
  expect(on.status).toBe(200)
  expect(await on.json()).toEqual({ turn: 1 })
  expect(
    await readFile(join(root, 'demos/chat.before/example.tsx'), 'utf8'),
  ).toBe('previous')
  const off = await request('before', { on: false })
  expect(off.status).toBe(200)
  expect(await off.json()).toEqual({ turn: null })
  expect(existsSync(join(root, 'demos/chat.before'))).toBe(false)
  store.update('chat', { turns: 1 })
  expect(await (await request('before', { on: true })).json()).toEqual({
    turn: null,
  })
})

test('before validates the boolean and malformed JSON returns 400', async () => {
  for (const body of [{}, { on: 'true' }])
    expect((await request('before', body)).status).toBe(400)
  expect(
    (await app.request('/api/sessions/chat/tray', { method: 'PUT', body: '{' }))
      .status,
  ).toBe(400)
})

test('before selects an explicit snapshot and ignores turn when hiding', async () => {
  await mkdir(paths.snapshotDir('chat', 1), { recursive: true })
  await writeFile(join(paths.snapshotDir('chat', 1), 'example.tsx'), 'chosen')
  const response = await request('before', { on: true, turn: 1 })
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({ turn: 1 })
  expect(
    await readFile(join(root, 'demos/chat.before/example.tsx'), 'utf8'),
  ).toBe('chosen')
  expect(
    await (await request('before', { on: false, turn: 99 })).json(),
  ).toEqual({ turn: null })
  expect(existsSync(join(root, 'demos/chat.before'))).toBe(false)
})

test('before rejects missing snapshots, invalid turns and malformed JSON', async () => {
  const missing = await request('before', { on: true, turn: 99 })
  expect(missing.status).toBe(404)
  expect(await missing.json()).toEqual({ error: 'no_snapshot' })
  for (const turn of [0, '2', -1, 1.5]) {
    const response = await request('before', { on: true, turn })
    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'invalid_body' })
  }
  const malformed = await app.request('/api/sessions/chat/before', {
    method: 'POST',
    body: '{',
  })
  expect(malformed.status).toBe(400)
  expect(await malformed.json()).toEqual({ error: 'invalid_body' })
  vi.spyOn(runner, 'running').mockReturnValue(true)
  expect((await request('before', { on: true, turn: 99 })).status).toBe(409)
})

test('concurrent explicit before requests leave one whole snapshot, never a mix', async () => {
  for (const turn of [1, 2]) {
    await mkdir(paths.snapshotDir('chat', turn), { recursive: true })
    await writeFile(
      join(paths.snapshotDir('chat', turn), 'example.tsx'),
      String(turn),
    )
    await writeFile(
      join(paths.snapshotDir('chat', turn), `only-${turn}.ts`),
      String(turn),
    )
  }
  const responses = await Promise.all(
    [1, 2].map((turn) => request('before', { on: true, turn })),
  )
  expect(responses.map((response) => response.status)).toEqual([200, 200])
  const { readdir } = await import('node:fs/promises')
  const slot = join(root, 'demos/chat.before')
  expect(await readFile(join(slot, 'example.tsx'), 'utf8')).toBe('2')
  expect((await readdir(slot)).sort()).toEqual(['example.tsx', 'only-2.ts'])
})

test('versions returns persisted snapshot history and rejects unknown sessions', async () => {
  expect(
    await (await app.request('/api/sessions/chat/versions')).json(),
  ).toEqual([])
  await mkdir(paths.snapshotDir('chat', 1), { recursive: true })
  const event = store.append('chat', {
    type: 'turn_end',
    turn: 1,
    stopReason: 'end_turn',
    previewOk: true,
  })
  const response = await app.request('/api/sessions/chat/versions')
  expect(response.status).toBe(200)
  expect(await response.json()).toEqual([
    {
      turn: 1,
      at: event.at,
      kind: 'turn',
      text: '',
      items: 0,
      auto: false,
      previewOk: true,
      current: true,
    },
  ])
  const missing = await app.request('/api/sessions/unknown/versions')
  expect(missing.status).toBe(404)
  expect(await missing.json()).toEqual({ error: 'not_found' })
})
