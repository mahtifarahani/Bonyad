import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test } from 'vitest'

import { deleteFile } from '../../server/tools/path-guard.ts'

test('deleteFile removes a demo file and refuses a folder', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sketch-fs-'))
  try {
    const demo = join(root, 'demo')
    mkdirSync(demo)
    writeFileSync(join(demo, 'a.ts'), 'A')
    mkdirSync(join(demo, 'folder'))
    await deleteFile({ repoRoot: root, demo }, 'a.ts')
    expect(existsSync(join(demo, 'a.ts'))).toBe(false)
    await expect(
      deleteFile({ repoRoot: root, demo }, 'folder'),
    ).rejects.toThrow('not a file: folder')
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
