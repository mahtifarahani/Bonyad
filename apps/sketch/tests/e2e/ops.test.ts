import type { ChatEvent } from '../../shared/protocol.ts'

import * as childProcess from 'node:child_process'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

import { afterAll, beforeAll, expect, test, vi } from 'vitest'

import { chatDir } from '../../server/paths.ts'
import * as cleanup from './cleanup.ts'
import { startSketch } from './server.ts'

vi.mock('node:child_process', { spy: true })
vi.mock('./cleanup.ts', { spy: true })
let server: Awaited<ReturnType<typeof startSketch>>
let child: childProcess.ChildProcess
const ids: string[] = []
const request = (path: string, body: unknown = {}) =>
  fetch(server.origin + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
async function events(id: string): Promise<ChatEvent[]> {
  const text = await readFile(join(chatDir(id), 'events.ndjson'), 'utf8').catch(
    (error) => {
      if (error.code === 'ENOENT') return ''
      throw error
    },
  )
  return text
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as ChatEvent)
}
async function create(text: string) {
  const response = await request('/api/sessions')
  expect(response.status).toBe(201)
  const { id } = await response.json()
  ids.push(id)
  expect((await request(`/api/sessions/${id}/messages`, { text })).status).toBe(
    202,
  )
  return id as string
}
function descendants(parent: number): number[] {
  let direct: number[]
  try {
    direct = childProcess
      .execFileSync('pgrep', ['-P', String(parent)], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(Number)
  } catch (error) {
    if ((error as { status?: number }).status === 1) return []
    throw error
  }
  return direct.flatMap((pid) => [pid, ...descendants(pid)])
}
function cliPids() {
  const tree = descendants(child.pid!)
  return tree.filter((pid) => {
    try {
      return /\/claude-agent-sdk-[^/]+\/claude(?:\s|$)/.test(
        childProcess.execFileSync('ps', ['-o', 'command=', '-p', String(pid)], {
          encoding: 'utf8',
          stdio: ['ignore', 'pipe', 'pipe'],
        }),
      )
    } catch (error) {
      if ((error as { status?: number }).status === 1) return false
      throw error
    }
  })
}
function alive(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ESRCH') return false
    throw error
  }
}
async function cancel(id: string) {
  expect((await request(`/api/sessions/${id}/cancel`)).status).toBe(204)
  await expect
    .poll(async () => (await events(id)).at(-1), { timeout: 5000 })
    .toMatchObject({ type: 'turn_end', stopReason: 'cancelled' })
}
beforeAll(async () => {
  const actual = await vi.importActual<typeof cleanup>('./cleanup.ts')
  // The shared helper must never remove a chat created by the live supervisor.
  vi.mocked(cleanup.cleanupSession).mockImplementation(async (id) => {
    if (ids.includes(id)) await actual.cleanupSession(id)
  })
  server = await startSketch({
    port: 6042,
    previewPort: 6043,
    fakeModelPort: 6052,
    env: { SKETCH_MAX_ACTIVE: '3' },
  })
  child = vi
    .mocked(childProcess.spawn)
    .mock.results.find((result) =>
      result.value?.spawnargs?.includes('server/main.ts'),
    )!.value
  if (typeof child.pid !== 'number') throw new Error('the server did not start')
})
afterAll(async () => {
  await server?.stop()
  vi.restoreAllMocks()
})

test('four SLOW chats run at most three cli processes', async () => {
  const slow: string[] = []
  for (let n = 0; n < 4; n++) slow.push(await create('SLOW'))
  await expect.poll(cliPids, { timeout: 15_000 }).toHaveLength(3)
  await expect
    .poll(
      async () =>
        (await Promise.all(slow.slice(0, 3).map(events))).every((list) =>
          list.some((e) => e.type === 'tool_start'),
        ),
      { timeout: 30_000 },
    )
    .toBe(true)
  expect((await events(slow[3]!)).some((e) => e.type === 'waiting')).toBe(true)
  expect((await events(slow[3]!)).some((e) => e.type === 'tool_start')).toBe(
    false,
  )
  let max = 0,
    rssKiB = 0,
    freeBytes = 0
  for (let n = 0; n < 10; n++) {
    const pids = cliPids()
    max = Math.max(max, pids.length)
    expect(pids.length).toBeLessThanOrEqual(3)
    expect(pids).toHaveLength(3)
    const rss = childProcess.execFileSync(
      'ps',
      ['-o', 'rss=', '-p', pids.join(',')],
      {
        encoding: 'utf8',
      },
    )
    rssKiB = Math.max(
      rssKiB,
      rss
        .trim()
        .split(/\s+/)
        .reduce((sum, value) => sum + Number(value), 0),
    )
    const vm = childProcess.execFileSync('vm_stat', { encoding: 'utf8' })
    const pageSize = Number(/page size of (\d+) bytes/.exec(vm)![1])
    freeBytes = Math.max(
      freeBytes,
      Number(/Pages free:\s+(\d+)/.exec(vm)![1]) * pageSize,
    )
    await delay(500)
  }
  expect(max).toBe(3)
  console.log(`OPS_MEMORY rss_kib=${rssKiB} peak_free_bytes=${freeBytes}`)
  await cancel(slow[0]!)
  // turn_start is persisted on enqueue; tool output proves the waiting chat got a slot.
  await expect
    .poll(
      async () => (await events(slow[3]!)).some((e) => e.type === 'tool_start'),
      {
        timeout: 5000,
      },
    )
    .toBe(true)
  expect((await events(slow[3]!)).some((e) => e.type === 'turn_start')).toBe(
    true,
  )
  await Promise.all(slow.slice(1).map(cancel))
  await expect.poll(cliPids, { timeout: 3000 }).toEqual([])
})

test('an idle chat holds no cli process', async () => {
  const id = await create('BUILD')
  await expect
    .poll(async () => (await events(id)).at(-1), { timeout: 120_000 })
    .toMatchObject({
      type: 'turn_end',
      stopReason: 'end_turn',
      previewOk: true,
    })
  await expect.poll(cliPids, { timeout: 3000 }).toEqual([])
})

test('SIGTERM with three running chats leaves no cli process', async () => {
  const slow: string[] = []
  for (let n = 0; n < 3; n++) slow.push(await create('SLOW'))
  await expect.poll(cliPids, { timeout: 15_000 }).toHaveLength(3)
  await expect
    .poll(
      async () =>
        (await Promise.all(slow.map(events))).every((list) =>
          list.some((e) => e.type === 'tool_start'),
        ),
      { timeout: 30_000 },
    )
    .toBe(true)
  const tree = descendants(child.pid!)
  const exited = once(child, 'exit')
  const started = Date.now()
  child.kill('SIGTERM')
  expect(await exited).toEqual([0, null])
  expect(Date.now() - started).toBeLessThan(10_000)
  for (const id of slow)
    expect((await events(id)).at(-1)).toMatchObject({
      type: 'turn_end',
      stopReason: 'cancelled',
    })
  await expect.poll(() => tree.filter(alive), { timeout: 3000 }).toEqual([])
})
