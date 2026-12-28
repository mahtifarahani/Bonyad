import { existsSync, realpathSync } from 'node:fs'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import {
  assertSessionId,
  APP_ROOT,
  chatDir,
  demoDir,
  DEMOS_DIR,
  diskPath,
  missingMcpServers,
  REPO_ROOT,
  shotsDir,
} from '../../server/paths.ts'

test('assertSessionId accepts valid ids', () =>
  expect(assertSessionId('wrun_01J9X')).toBe('wrun_01J9X'))
test('assertSessionId rejects traversal and separators', () => {
  for (const bad of ['', '../x', 'a/b', '.hidden', 'a b'])
    expect(() => assertSessionId(bad)).toThrow('invalid session id')
})
test('demoDir is under DEMOS_DIR', () =>
  expect(demoDir('abc')).toBe(join(DEMOS_DIR, 'abc')))
test('REPO_ROOT holds pnpm-workspace.yaml', () =>
  expect(existsSync(join(REPO_ROOT, 'pnpm-workspace.yaml'))).toBe(true))

test('shots stay under their chat and reject unsafe session ids', () => {
  expect(shotsDir('abc')).toBe(join(chatDir('abc'), 'shots'))
  expect(() => shotsDir('../escape')).toThrow('invalid session id')
})

test('paths have the case on disk, so a file is always inside its own root', () => {
  expect(APP_ROOT).toBe(realpathSync.native(APP_ROOT))
  const other = APP_ROOT.toUpperCase()
  // Only a case-insensitive disk opens it.
  expect(diskPath(other)).toBe(existsSync(other) ? APP_ROOT : other)
  expect(diskPath('/not/there')).toBe('/not/there')
})

test('an MCP server without its built file is named', () => {
  expect(
    missingMcpServers({ here: import.meta.filename, gone: '/not/dist.js' }),
  ).toEqual(['gone'])
})
