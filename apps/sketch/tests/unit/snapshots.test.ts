import {
  mkdir,
  mkdtemp,
  readFile,
  realpath,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, expect, test } from 'vitest'

import {
  listDemoFiles,
  restoreSnapshot,
  snapshotTurn,
} from '../../server/demo-files.ts'

let dir: string
let demo: string
let snapshot: string
beforeEach(async () => {
  dir = await realpath(await mkdtemp(join(tmpdir(), 'sketch-snapshot-')))
  demo = join(dir, 'demo')
  snapshot = join(dir, 'snapshot')
  await mkdir(join(demo, 'files'), { recursive: true })
  await writeFile(join(demo, 'example.tsx'), 'v1')
  await writeFile(join(demo, 'files/a.ts'), 'a')
})
afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

test('snapshot then restore brings back deleted and changed files and removes new ones', async () => {
  await snapshotTurn(demo, snapshot)
  await writeFile(join(demo, 'example.tsx'), 'v2')
  await rm(join(demo, 'files/a.ts'))
  await writeFile(join(demo, 'b.ts'), 'b')
  await restoreSnapshot(snapshot, demo)
  expect(await listDemoFiles(demo)).toEqual(['example.tsx', 'files/a.ts'])
  expect(await readFile(join(demo, 'example.tsx'), 'utf8')).toBe('v1')
})

test('restore of a missing snapshot throws and leaves the demo alone', async () => {
  await expect(restoreSnapshot(snapshot, demo)).rejects.toThrow('no snapshot')
  expect(await readFile(join(demo, 'example.tsx'), 'utf8')).toBe('v1')
})

test('snapshot replaces its destination and an absent demo produces an empty snapshot', async () => {
  await snapshotTurn(demo, snapshot)
  await rm(demo, { recursive: true })
  await snapshotTurn(demo, snapshot)
  expect(await listDemoFiles(snapshot)).toEqual([])
  await restoreSnapshot(snapshot, demo)
  expect(await listDemoFiles(demo)).toEqual([])
})

test('refuses symlinked roots for snapshot, restore and listing', async () => {
  const linked = join(dir, 'linked')
  await symlink(demo, linked)
  await expect(snapshotTurn(linked, snapshot)).rejects.toThrow('symlink')
  await expect(restoreSnapshot(linked, demo)).rejects.toThrow('symlink')
  await expect(listDemoFiles(linked)).rejects.toThrow('symlink')
  expect(await readFile(join(demo, 'example.tsx'), 'utf8')).toBe('v1')
})

test('refuses nested symlinks before replacing a snapshot or demo', async () => {
  await snapshotTurn(demo, snapshot)
  await symlink(join(demo, 'example.tsx'), join(demo, 'files/link'))
  await expect(snapshotTurn(demo, snapshot)).rejects.toThrow('symlink')
  expect(await readFile(join(snapshot, 'example.tsx'), 'utf8')).toBe('v1')
  await symlink(join(demo, 'example.tsx'), join(snapshot, 'link'))
  await expect(restoreSnapshot(snapshot, demo)).rejects.toThrow('symlink')
  expect(await readFile(join(demo, 'example.tsx'), 'utf8')).toBe('v1')
})
