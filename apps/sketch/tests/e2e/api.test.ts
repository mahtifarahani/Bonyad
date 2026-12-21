import type { ChatEvent } from '../../shared/protocol.ts'

import * as childProcess from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { chatDir, demoDir } from '../../server/paths.ts'
import { e2ePort } from './ports.ts'
import { startSketch } from './server.ts'

let server: Awaited<ReturnType<typeof startSketch>>
let id: string
let child: childProcess.ChildProcess
vi.mock('node:child_process', { spy: true })
const spawn = vi.mocked(childProcess.spawn)
const request = (path: string, body?: unknown) =>
  fetch(
    server.origin + path,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        },
  )
const post = (path: string) => fetch(server.origin + path, { method: 'POST' })
async function events(session: string, after = 0) {
  const response = await request(
    `/api/sessions/${session}/events?after=${after}`,
  )
  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  const result: ChatEvent[] = []
  try {
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) throw new Error('SSE ended before turn_end')
      buffer += decoder.decode(chunk.value, { stream: true })
      let boundary: number
      while ((boundary = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, boundary)
        buffer = buffer.slice(boundary + 2)
        const data = frame.split('\n').find((line) => line.startsWith('data: '))
        if (data) {
          const event = JSON.parse(data.slice(6)) as ChatEvent
          result.push(event)
          if (event.type === 'turn_end') return result
        }
      }
    }
  } finally {
    await reader.cancel()
  }
}
beforeAll(async () => {
  const actual =
    await vi.importActual<typeof childProcess>('node:child_process')
  spawn.mockImplementation(((
    command: string,
    args: string[],
    options: childProcess.SpawnOptions,
  ) => actual.spawn(command, args, options)) as typeof childProcess.spawn)
  server = await startSketch({
    port: 6040,
    previewPort: 6041,
    fakeModelPort: 6050,
  })
  child = spawn.mock.results.find((result) =>
    result.value?.spawnargs?.includes('server/main.ts'),
  )?.value as childProcess.ChildProcess
  child.stdout?.on('data', (chunk) => {
    for (const line of String(chunk).split('\n'))
      if (line.startsWith('sketch shutdown:')) console.log(line)
  })
})
afterAll(async () => {
  await server?.stop()
  vi.restoreAllMocks()
})
test('config and models', async () => {
  expect(await (await request('/api/config')).json()).toEqual({
    previewOrigin: `http://127.0.0.1:${e2ePort(6041)}`,
  })
  const models = await (await request('/api/models')).json()
  expect(models.default).toBe('fake-1')
  expect(models.models.map((m: { id: string }) => m.id)).toEqual([
    'fake-1',
    'fake-2',
    'claude-sonnet-fake',
  ])
})
test('create, send BUILD, stream events until turn_end', async () => {
  const created = await request('/api/sessions', {})
  expect(created.status).toBe(201)
  id = (await created.json()).id
  const sent = await request(`/api/sessions/${id}/messages`, { text: 'BUILD' })
  expect(sent.status).toBe(202)
  expect(await sent.json()).toEqual({ turn: 1, steered: false })
  const seen = await events(id)
  for (const type of [
    'user',
    'turn_start',
    'tool_start',
    'tool_end',
    'text',
    'turn_end',
  ])
    expect(seen.map((e) => e.type)).toContain(type)
  expect(seen.at(-1)).toMatchObject({ type: 'turn_end', previewOk: true })
})
test('create stores the effort and refuses one the model lacks', async () => {
  const created = await request('/api/sessions', {
    model: 'fake-1',
    effort: 'high',
  })
  expect(created.status).toBe(201)
  expect(await created.json()).toMatchObject({ effort: 'high' })
  const fallback = await (
    await request('/api/sessions', { model: 'fake-1' })
  ).json()
  expect(fallback.effort).toBe('low')
  expect(
    (await request('/api/sessions', { model: 'fake-1', effort: 'max' })).status,
  ).toBe(400)
  expect(
    (await request('/api/sessions', { model: 'fake-2', effort: 'low' })).status,
  ).toBe(400)
})
test('events?after replays only newer events', async () => {
  const seen = await events(id, 2)
  expect(seen.every((e) => e.seq > 2)).toBe(true)
  expect(seen[0]?.seq).toBe(3)
})
test('restore while running is 409', async () => {
  const session = (await (await request('/api/sessions', {})).json()).id
  await request(`/api/sessions/${session}/messages`, { text: 'SLOW' })
  const restored = await request(`/api/sessions/${session}/restore`, {
    turn: 1,
  })
  expect(restored.status).toBe(409)
  expect(await restored.json()).toEqual({ error: 'busy' })
  await post(`/api/sessions/${session}/cancel`)
  await events(session)
})
test('delete stops a running chat and removes it with its demo', async () => {
  const session = (await (await request('/api/sessions', {})).json()).id
  await request(`/api/sessions/${session}/messages`, { text: 'SLOW' })
  const deleted = await fetch(`${server.origin}/api/sessions/${session}`, {
    method: 'DELETE',
  })
  expect(deleted.status).toBe(204)
  const list: { id: string }[] = await (await request('/api/sessions')).json()
  expect(list.some((s) => s.id === session)).toBe(false)
  expect((await request(`/api/sessions/${session}/events`)).status).toBe(404)
  expect(existsSync(chatDir(session))).toBe(false)
  expect(existsSync(demoDir(session))).toBe(false)
  const again = await fetch(`${server.origin}/api/sessions/${session}`, {
    method: 'DELETE',
  })
  expect(again.status).toBe(404)
})
test('approve, then metrics list and detail show the session', async () => {
  expect((await post(`/api/sessions/${id}/approve`)).status).toBe(200)
  const metric = await (await request('/api/metrics/' + id)).json()
  expect(metric.approvedAt).toBeTypeOf('number')
  expect(
    (await (await request('/api/metrics')).json()).some(
      (m: { sessionId: string }) => m.sessionId === id,
    ),
  ).toBe(true)
})
test('unknown session is 404 everywhere', async () => {
  for (const path of ['events', 'shots/final.png'])
    expect((await request('/api/sessions/missing/' + path)).status).toBe(404)
  for (const path of [
    'messages',
    'cancel',
    'answer',
    'restore',
    'approve',
    'check',
  ])
    expect((await request('/api/sessions/missing/' + path, {})).status).toBe(
      404,
    )
  expect((await request('/api/metrics/missing')).status).toBe(404)
})
test('messages validates its body', async () => {
  const ref = {
    id: 's',
    file: 'example.tsx',
    line: 2,
    col: 3,
    component: 'Button',
    tag: 'button',
    label: 'دکمه «افزودن»',
    snapshotTurn: 1,
  }
  for (const body of [
    {},
    { text: '' },
    { text: 'x'.repeat(32769) },
    { text: '', items: [{ n: 1, note: 'x', selection: [] }] },
  ])
    expect((await request(`/api/sessions/${id}/messages`, body)).status).toBe(
      400,
    )
  const before = (await events(id)).at(-1)!.seq
  const sent = await request(`/api/sessions/${id}/messages`, {
    text: '',
    items: [{ n: 1, note: 'بزرگ‌تر', selection: [ref] }],
  })
  expect(sent.status).toBe(202)
  const seen = await events(id, before)
  expect(seen.findLast((e) => e.type === 'user')).toMatchObject({
    items: [{ n: 1, note: 'بزرگ‌تر' }],
  })
  const answered = await request(`/api/sessions/${id}/answer`, {
    qid: 'none',
    answers: { q: ['a', 'b'] },
  })
  expect(answered.status).toBe(404)
})
test('shots refuses a path with a slash', async () => {
  expect((await request(`/api/sessions/${id}/shots/a%2Fb.png`)).status).toBe(
    400,
  )
})
test('the shell page is served', async () => {
  const page = await request('/')
  expect(page.status).toBe(200)
  expect(page.headers.get('content-type')).toContain('text/html')
  expect(await page.text()).toContain('id="root"')
})

test('SIGTERM drains a slow turn and leaves no child processes', async () => {
  expect(child?.pid).toBeTypeOf('number')
  const session = (await (await request('/api/sessions', {})).json()).id
  await request(`/api/sessions/${session}/messages`, { text: 'SLOW' })
  const sse = await request(`/api/sessions/${session}/events`)
  const reader = sse.body!.getReader()
  await reader.read() // Keep the SSE client open while the SDK query runs.
  const client = await (await request('/@vite/client')).text()
  const token = /const wsToken = ("[^"]+")/.exec(client)?.[1]
  expect(token).toBeDefined()
  const hmr = new WebSocket(
    server.origin.replace('http:', 'ws:') + '/?token=' + JSON.parse(token!),
    'vite-hmr',
  )
  await new Promise<void>((resolve, reject) => {
    hmr.addEventListener('open', () => resolve(), { once: true })
    hmr.addEventListener(
      'error',
      () => reject(new Error('HMR connection failed')),
      { once: true },
    )
  })
  const hmrClosed = new Promise<void>((resolve) =>
    hmr.addEventListener('close', () => resolve(), { once: true }),
  )
  const rows = childProcess
    .execFileSync('ps', ['-axo', 'pid=,ppid=,comm='], { encoding: 'utf8' })
    .trim()
    .split('\n')
    .map((line) => {
      const [, pid, parent, command] = line.match(/^\s*(\d+)\s+(\d+)\s+(.*)$/)!
      return { pid: Number(pid), parent: Number(parent), command }
    })
  const tree = new Set([child.pid!])
  for (let size = 0; size !== tree.size;) {
    size = tree.size
    for (const row of rows) if (tree.has(row.parent)) tree.add(row.pid)
  }
  const descendants = rows.filter(
    (row) => row.pid !== child.pid && tree.has(row.pid),
  )
  // BUILD above starts Chrome; Vite starts its build helpers in this same tree.
  expect(descendants.some((row) => /Chrome/i.test(row.command))).toBe(true)
  const started = Date.now()
  const exited = once(child, 'exit')
  child.kill('SIGTERM')
  expect(await exited).toEqual([0, null])
  expect(Date.now() - started).toBeLessThan(10_000)
  await hmrClosed
  await reader.cancel().catch(() => {})
  const persisted = (
    await readFile(join(chatDir(session), 'events.ndjson'), 'utf8')
  )
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as ChatEvent)
  expect(persisted.at(-1)).toMatchObject({
    type: 'turn_end',
    stopReason: 'cancelled',
  })
  await vi.waitFor(
    () => {
      const living = new Set(
        childProcess
          .execFileSync('ps', ['-axo', 'pid='], { encoding: 'utf8' })
          .trim()
          .split(/\s+/)
          .map(Number),
      )
      expect(descendants.filter((row) => living.has(row.pid))).toEqual([])
    },
    { timeout: 5000 },
  )
})
