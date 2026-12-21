import { appendFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { ChatStore } from '../../server/chats/store.ts'

let dir: string
let store: ChatStore
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'sketch-chats-'))
  store = new ChatStore(dir)
  store.create({ id: 'one', model: 'test-model', createdAt: 10 })
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

test('append assigns increasing seq and notifies subscribers', () => {
  const received: number[] = []
  const unsubscribe = store.subscribe('one', (event) =>
    received.push(event.seq),
  )
  const first = store.append('one', { type: 'approved' })
  expect(first).toMatchObject({ seq: 1, type: 'approved' })
  expect(first.at).toBeGreaterThan(0)
  expect(store.append('one', { type: 'unapproved' }).seq).toBe(2)
  unsubscribe()
  store.append('one', { type: 'approved' })
  expect(received).toEqual([1, 2])
})

test('events(after) replays only newer events', () => {
  store.append('one', { type: 'approved' })
  store.append('one', { type: 'unapproved' })
  expect(store.events('one', 1).map((e) => e.seq)).toEqual([2])
})

test('load restores meta and events from disk', async () => {
  store.append('one', { type: 'approved' })
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')).toEqual({
    id: 'one',
    model: 'test-model',
    createdAt: 10,
    title: '',
    turns: 0,
    approvedAt: null,
    pendingMessages: [],
    sdkSessionId: null,
    pendingNote: null,
  })
  expect(loaded.events('one')).toEqual(store.events('one'))
  expect(loaded.append('one', { type: 'unapproved' }).seq).toBe(2)
})

test('update persists the title and pendingNote', async () => {
  store.update('one', { title: 'Request', pendingNote: 'Continue' })
  expect(
    JSON.parse(await readFile(join(dir, 'one/meta.json'), 'utf8')),
  ).toMatchObject({
    title: 'Request',
    pendingNote: 'Continue',
  })
})

test('list orders newest first and missing directories load empty', async () => {
  store.create({ id: 'two', model: 'test-model', createdAt: 20 })
  expect(store.list().map((m) => m.id)).toEqual(['two', 'one'])
  const empty = new ChatStore(join(dir, 'missing'))
  await empty.load()
  expect(empty.list()).toEqual([])
})

test('session IDs cannot escape the chat directory or overwrite existing sessions', () => {
  expect(() =>
    store.create({ id: '../escape', model: 'm', createdAt: 1 }),
  ).toThrow('invalid session id')
  expect(() => store.create({ id: 'one', model: 'm', createdAt: 1 })).toThrow(
    'chat already exists',
  )
})

test.each(['{"type":"text","seq":2', 'broken-secret\n'])(
  'load recovers a corrupt final record: %s',
  async (tail) => {
    const first = store.append('one', { type: 'approved' })
    const path = join(dir, 'one/events.ndjson')
    await appendFile(path, tail)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const loaded = new ChatStore(dir)
      await loaded.load()
      expect(loaded.events('one')).toEqual([first])
      expect(warn).toHaveBeenCalledExactlyOnceWith(
        'Discarded corrupt trailing chat event',
      )
      expect(loaded.append('one', { type: 'unapproved' }).seq).toBe(2)
      const reloaded = new ChatStore(dir)
      await reloaded.load()
      expect(reloaded.events('one').map((event) => event.seq)).toEqual([1, 2])
      expect(warn).toHaveBeenCalledTimes(1)
    } finally {
      warn.mockRestore()
    }
  },
)

test('load rejects corruption before the final record', async () => {
  store.append('one', { type: 'approved' })
  await writeFile(
    join(dir, 'one/events.ndjson'),
    'broken\n' + JSON.stringify(store.events('one')[0]) + '\n',
  )
  await expect(new ChatStore(dir).load()).rejects.toThrow('is not valid JSON')
})

test('a throwing subscriber does not interrupt delivery or expose event content', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {})
  const received: number[] = []
  store.subscribe('one', () => {
    throw new Error('secret event content')
  })
  store.subscribe('one', (event) => received.push(event.seq))
  try {
    const event = store.append('one', {
      type: 'text',
      turn: 1,
      delta: 'secret event content',
    })
    expect(received).toEqual([1])
    expect(store.events('one')).toEqual([event])
    expect(
      JSON.parse(
        (await readFile(join(dir, 'one/events.ndjson'), 'utf8')).trim(),
      ),
    ).toEqual(event)
    expect(log).toHaveBeenCalledExactlyOnceWith('Chat event subscriber failed')
  } finally {
    log.mockRestore()
  }
})

test('load preserves a valid final record without a newline before appending', async () => {
  const first = store.append('one', { type: 'approved' })
  await writeFile(join(dir, 'one/events.ndjson'), '\n' + JSON.stringify(first))
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.append('one', { type: 'unapproved' }).seq).toBe(2)
  const reloaded = new ChatStore(dir)
  await reloaded.load()
  expect(reloaded.events('one').map((event) => event.seq)).toEqual([1, 2])
})

test('pending messages persist in order and returned metadata cannot mutate them', async () => {
  store.update('one', {
    pendingMessages: [{ text: 'first' }, { text: 'second' }],
  })
  store.get('one')!.pendingMessages.shift()
  store.list()[0]!.pendingMessages.push({ text: 'unpersisted' })
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')!.pendingMessages).toEqual([
    { text: 'first' },
    { text: 'second' },
  ])
  loaded.update('one', { pendingMessages: [{ text: 'second' }] })
  await loaded.load()
  expect(loaded.get('one')!.pendingMessages).toEqual([{ text: 'second' }])
})

test('legacy string queue entries load as SendBody', async () => {
  const path = join(dir, 'one/meta.json')
  const meta = JSON.parse(await readFile(path, 'utf8'))
  meta.pendingMessages = ['a']
  await writeFile(path, JSON.stringify(meta))
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')!.pendingMessages).toEqual([{ text: 'a' }])
})

test('tray persists through load', async () => {
  const tray = [
    {
      n: 1,
      note: 'بزرگ‌تر',
      selection: [
        {
          id: 's1',
          file: 'example.tsx',
          line: 3,
          col: 5,
          component: 'Button',
          tag: 'button',
          label: 'دکمه «افزودن»',
          snapshotTurn: 1,
        },
      ],
    },
  ]
  store.update('one', { tray })
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')!.tray).toEqual(tray)
})

test('older chats load with an empty pending queue', async () => {
  const path = join(dir, 'one/meta.json')
  const meta = JSON.parse(await readFile(path, 'utf8'))
  delete meta.pendingMessages
  delete meta.streamCursor
  delete meta.streamTurns
  delete meta.submitted
  await writeFile(path, JSON.stringify(meta))
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')!.pendingMessages).toEqual([])
})

test('SDK session identity persists and legacy stream fields are ignored', async () => {
  store.update('one', { sdkSessionId: 'one' })
  const path = join(dir, 'one/meta.json')
  const meta = JSON.parse(await readFile(path, 'utf8'))
  await writeFile(
    path,
    JSON.stringify({
      ...meta,
      streamCursor: 17,
      streamTurns: {},
      submitted: {},
    }),
  )
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')?.sdkSessionId).toBe('one')
  expect(loaded.get('one')).not.toHaveProperty('submitted')
})

test('load skips a folder without meta.json instead of failing startup', async () => {
  const { mkdir } = await import('node:fs/promises')
  await mkdir(join(dir, 'baseline-only'))
  await writeFile(join(dir, 'baseline-only', 'stray.json'), '{}')
  const loaded = new ChatStore(dir)
  await loaded.load()
  expect(loaded.get('one')?.id).toBe('one')
  expect(loaded.get('baseline-only')).toBeUndefined()
})

test('remove forgets the chat and deletes its folder, so it stays gone after a reload', async () => {
  store.append('one', { type: 'approved' })
  store.remove('one')
  expect(store.get('one')).toBeUndefined()
  expect(store.list()).toEqual([])
  expect(() => store.events('one')).toThrow('chat not found')
  await expect(readFile(join(dir, 'one', 'meta.json'))).rejects.toThrow(
    'ENOENT',
  )
  const reloaded = new ChatStore(dir)
  await reloaded.load()
  expect(reloaded.list()).toEqual([])
  expect(() => store.remove('one')).toThrow('chat not found')
})
