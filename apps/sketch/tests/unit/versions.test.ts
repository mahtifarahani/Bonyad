import type * as PathsModule from '../../server/paths.ts'
import type * as VersionsModule from '../../server/chats/versions.ts'
import type { ChatMeta } from '../../server/chats/store.ts'
import type {
  ChatEvent,
  ChatEventBody,
  TrayItem,
} from '../../shared/protocol.ts'

import { mkdir, mkdtemp, rm, stat } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test, vi } from 'vitest'

let root: string
let paths: typeof PathsModule
let listVersions: typeof VersionsModule.listVersions
const meta = { turns: 4 } as ChatMeta

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'sketch-versions-'))
  vi.stubEnv('SKETCH_STATE_DIR', root)
  vi.resetModules()
  paths = await import('../../server/paths.ts')
  ;({ listVersions } = await import('../../server/chats/versions.ts'))
})

afterEach(async () => {
  vi.unstubAllEnvs()
  vi.resetModules()
  await rm(root, { recursive: true, force: true })
})

function event(body: ChatEventBody, at = 123): ChatEvent {
  return { ...body, at, seq: 1 }
}

async function snapshot(turn: number) {
  await mkdir(paths.snapshotDir('chat', turn), { recursive: true })
}

test('derives versions from snapshots, first non-steered users and final events', async () => {
  for (const turn of [1, 2, 4]) await snapshot(turn)
  const events = [
    event({ type: 'user', turn: 1, steered: true, text: 'Ignore me' }),
    event({
      type: 'user',
      turn: 1,
      steered: false,
      text: '# **First**\nSecond',
      auto: true,
      items: [{ n: 1, note: '', selection: [] } as TrayItem],
    }),
    event({
      type: 'user',
      turn: 1,
      steered: false,
      text: 'Not the first',
      items: [],
    }),
    event(
      { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: true },
      100,
    ),
    event(
      { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: false },
      101,
    ),
    event(
      {
        type: 'manual_edit',
        turn: 2,
        file: 'example.tsx',
        oldText: '',
        newText: '😀'.repeat(81),
      },
      200,
    ),
    event(
      { type: 'turn_end', turn: 3, stopReason: 'error', previewOk: false },
      300,
    ),
    event(
      { type: 'turn_end', turn: 4, stopReason: 'end_turn', previewOk: null },
      400,
    ),
  ]
  expect(listVersions('chat', meta, events)).toEqual([
    {
      turn: 4,
      at: 400,
      kind: 'turn',
      text: '',
      items: 0,
      auto: false,
      previewOk: null,
      current: true,
    },
    {
      turn: 2,
      at: 200,
      kind: 'manual_edit',
      text: '😀'.repeat(80),
      items: 0,
      auto: false,
      previewOk: null,
      current: false,
    },
    {
      turn: 1,
      at: 100,
      kind: 'turn',
      text: 'First',
      items: 1,
      auto: true,
      previewOk: true,
      current: false,
    },
  ])
  expect(
    listVersions('chat', { ...meta, restoredTurn: 2 }, events)
      .filter((v) => v.current)
      .map((v) => v.turn),
  ).toEqual([2])
  expect(
    listVersions('chat', { ...meta, turns: 5 }, events).some((v) => v.current),
  ).toBe(false)
})

test('uses snapshot mtime for legacy events without at and null for missing previewOk', async () => {
  await snapshot(1)
  const legacy = {
    type: 'turn_end',
    turn: 1,
    stopReason: 'end_turn',
    seq: 1,
  } as ChatEvent
  expect(listVersions('chat', meta, [legacy])[0]).toMatchObject({
    at: (await stat(paths.snapshotDir('chat', 1))).mtimeMs,
    previewOk: null,
  })
  expect(
    listVersions('chat', meta, [
      event(
        { type: 'turn_end', turn: 1, stopReason: 'end_turn', previewOk: false },
        0,
      ),
    ])[0]?.at,
  ).toBe(0)
})

test('a new chat has no versions, even if a snapshot has no final event', async () => {
  await snapshot(1)
  expect(listVersions('chat', { ...meta, turns: 0 }, [])).toEqual([])
})
