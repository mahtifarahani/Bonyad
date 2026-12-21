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

import { afterEach, expect, test, vi } from 'vitest'

import { e2ePort } from '../e2e/ports.ts'

const ports = [
  6031, 6032, 6037, 6040, 6041, 6042, 6043, 6044, 6045, 6047, 6050, 6051, 6052,
  6054, 6056,
]
afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

test('e2e bases retain legacy offsets, separate blocks and never use reserved ports', () => {
  const first = ports.map((port) => e2ePort(port, '6031'))
  const second = ports.map((port) => e2ePort(port, '6131'))
  expect(first).toEqual(ports)
  expect(second).toEqual(ports.map((port) => port + 100))
  expect(first.filter((port) => second.includes(port))).toEqual([])
  for (const reserved of [6070, 6071, 6080, 6081, 6086, 6087, 6090, 6091]) {
    expect([...first, ...second]).not.toContain(reserved)
    expect(() => e2ePort(6031, String(reserved))).toThrow('unreserved')
  }
  for (const invalid of ['', 'no', '6031.5', '1', '65500', '6060'])
    expect(() => e2ePort(6031, invalid)).toThrow(
      'SKETCH_E2E_PORT_BASE must select a valid',
    )
  expect(() => e2ePort(6070, '6031')).toThrow('outside')
  expect(e2ePort(6057, '6031')).toBe(6057)
  expect(() => e2ePort(6137, '6031')).toThrow('outside')
  expect(e2ePort(6057, '6131')).toBe(6157)
})

test('shell optimizer caches are isolated per run and per child server', async () => {
  async function cache(state: string, port: string) {
    vi.stubEnv('SKETCH_STATE_DIR', state)
    vi.stubEnv('SKETCH_PORT', port)
    vi.resetModules()
    return (await import('../../src/vite.config.ts')).default.cacheDir
  }
  const first = await cache('/tmp/run-a/.sketch', '6040')
  expect(first).toBe('/tmp/run-a/.sketch/vite-shell-6040')
  expect(await cache('/tmp/run-a/.sketch', '6044')).not.toBe(first)
  expect(await cache('/tmp/run-b/.sketch', '6140')).not.toBe(first)
})

test('path overrides and cleanup stay inside the run and preserve other sessions', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sketch-isolation-'))
  try {
    vi.stubEnv('SKETCH_STATE_DIR', join(root, 'state'))
    vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
    vi.resetModules()
    const paths = await import('../../server/paths.ts')
    const { chatIds, cleanupSession } = await import('../e2e/cleanup.ts')
    expect(paths.STATE_DIR).toBe(join(root, 'state'))
    expect(paths.DEMOS_DIR).toBe(join(root, 'demos'))
    expect(paths.CLAUDE_DIR).toBe(join(root, 'state/claude'))
    const directories = [
      paths.chatDir('mine'),
      paths.demoDir('mine'),
      paths.snapshotDir('mine', 1),
    ]
    for (const directory of directories)
      await mkdir(directory, { recursive: true })
    await mkdir(join(paths.STATE_DIR, 'metrics'), { recursive: true })
    await writeFile(join(paths.STATE_DIR, 'metrics/mine.json'), '{}')
    await mkdir(join(paths.CLAUDE_DIR, 'projects/project'), { recursive: true })
    await writeFile(join(paths.CLAUDE_DIR, 'projects/project/mine.jsonl'), '{}')
    const other = join(paths.CLAUDE_DIR, 'projects/project/other.jsonl')
    await writeFile(other, 'keep')
    expect(await chatIds()).toEqual(['mine'])
    await cleanupSession('mine')
    expect(await chatIds()).toEqual([])
    expect(await readdir(paths.DEMOS_DIR)).toEqual([])
    expect(await readdir(join(paths.STATE_DIR, 'snapshots'))).toEqual([])
    expect(await readdir(join(paths.STATE_DIR, 'metrics'))).toEqual([])
    expect(await readFile(other, 'utf8')).toBe('keep')
    expect(await readdir(join(paths.CLAUDE_DIR, 'projects/project'))).toEqual([
      'other.jsonl',
    ])
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
