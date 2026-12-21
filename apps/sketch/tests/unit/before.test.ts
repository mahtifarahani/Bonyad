import type * as PathsModule from '../../server/paths.ts'
import type * as BeforeModule from '../../server/agreement/before.ts'
import type { ChatMeta } from '../../server/chats/store.ts'

import { existsSync } from 'node:fs'
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

let root: string
let paths: typeof PathsModule
let before: typeof BeforeModule

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-before-'))
  vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
  vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
  vi.resetModules()
  paths = await import('../../server/paths.ts')
  before = await import('../../server/agreement/before.ts')
})

afterEach(async () => {
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

async function snapshot(turn: number, text: string) {
  const dir = paths.snapshotDir('chat', turn)
  await mkdir(join(dir, 'files'), { recursive: true })
  await writeFile(join(dir, 'files/title.ts'), text)
}

test('before is the latest snapshot below head, skipping gaps', () => {
  const exists = (n: number) => [1, 2, 4].includes(n)
  expect(before.beforeTurn(4, exists)).toBe(2)
  expect(before.beforeTurn(1, exists)).toBeNull()
  expect(before.beforeTurn(3, () => false)).toBeNull()
})

const head = (meta: ChatMeta) => () => meta.restoredTurn ?? meta.turns

test('beforeDemoDir validates the session id', () => {
  expect(before.beforeDemoDir('chat')).toBe(join(root, 'demos/chat.before'))
  for (const id of ['../chat', '/chat', '', 'chat\0'])
    expect(() => before.beforeDemoDir(id)).toThrow('invalid session id')
})

test('showBefore copies the snapshot below the restored head and replaces stale files', async () => {
  await snapshot(1, 'one')
  await snapshot(2, 'two')
  await snapshot(4, 'four')
  const store = new (await import('../../server/chats/store.ts')).ChatStore(
    join(root, 'chats'),
  )
  const meta: ChatMeta = store.create({
    id: 'chat',
    model: 'fake',
    createdAt: 0,
  })
  meta.turns = 4
  expect(await before.showBefore('chat', head(meta))).toEqual({ turn: 2 })
  expect(
    await readFile(join(root, 'demos/chat.before/files/title.ts'), 'utf8'),
  ).toBe('two')
  await writeFile(join(root, 'demos/chat.before/stale.ts'), 'stale')
  meta.restoredTurn = 2
  expect(await before.showBefore('chat', head(meta))).toEqual({ turn: 1 })
  expect(
    await readFile(join(root, 'demos/chat.before/files/title.ts'), 'utf8'),
  ).toBe('one')
  expect(existsSync(join(root, 'demos/chat.before/stale.ts'))).toBe(false)
  meta.restoredTurn = 1
  expect(await before.showBefore('chat', head(meta))).toBeNull()
  await before.hideBefore('chat')
  await before.hideBefore('chat')
  expect(existsSync(join(root, 'demos/chat.before'))).toBe(false)
})

test('hideBefore removes the before view without changing the live demo', async () => {
  await mkdir(join(root, 'demos/chat.before'), { recursive: true })
  await mkdir(paths.demoDir('chat'), { recursive: true })
  await writeFile(join(paths.demoDir('chat'), 'example.tsx'), 'live')
  await before.hideBefore('chat')
  expect(existsSync(join(root, 'demos/chat.before'))).toBe(false)
  expect(
    await readFile(join(paths.demoDir('chat'), 'example.tsx'), 'utf8'),
  ).toBe('live')
})

test('before folders are not sessions and session cleanup removes them', async () => {
  const { ChatStore } = await import('../../server/chats/store.ts')
  const store = new ChatStore(join(paths.STATE_DIR, 'chats'))
  store.create({ id: 'chat', model: 'fake', createdAt: 0 })
  await mkdir(join(root, 'demos/chat.before'), { recursive: true })
  const loaded = new ChatStore(join(paths.STATE_DIR, 'chats'))
  await loaded.load()
  expect(loaded.list().map((meta) => meta.id)).toEqual(['chat'])
  const { chatIds, cleanupSession } = await import('../e2e/cleanup.ts')
  expect(await chatIds()).toEqual(['chat'])
  await cleanupSession('chat')
  expect(await readdir(paths.DEMOS_DIR)).toEqual([])
})

test('a hide during the copy leaves no before folder behind', async () => {
  await snapshot(1, 'export const title = "old";')
  const meta = { turns: 2 } as ChatMeta
  const showing = before.showBefore('chat', head(meta))
  await before.hideBefore('chat')
  expect(await showing).toBeNull()
  expect(existsSync(before.beforeDemoDir('chat'))).toBe(false)
})

test('a failed queued copy does not block the next show or hide', async () => {
  await snapshot(1, 'one')
  await snapshot(2, 'two')
  const { symlink } = await import('node:fs/promises')
  await symlink(
    join(paths.snapshotDir('chat', 1), 'files/title.ts'),
    join(paths.snapshotDir('chat', 1), 'link.ts'),
  )
  const meta = { turns: 3 } as ChatMeta
  const failed = before.showBefore('chat', head(meta), 1)
  const next = before.showBefore('chat', head(meta), 2)
  await expect(failed).rejects.toThrow('symlink paths are not allowed')
  expect(await next).toEqual({ turn: 2 })
  expect(
    await readFile(
      join(before.beforeDemoDir('chat'), 'files/title.ts'),
      'utf8',
    ),
  ).toBe('two')
  await before.hideBefore('chat')
  expect(existsSync(before.beforeDemoDir('chat'))).toBe(false)
})
