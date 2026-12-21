import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, vi } from 'vitest'

test('E2E cleanup tolerates absent directories but propagates other filesystem failures', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sketch-cleanup-'))
  try {
    vi.stubEnv('SKETCH_STATE_DIR', root)
    vi.stubEnv('SKETCH_DEMOS_DIR', join(root, 'demos'))
    vi.resetModules()
    const { chatIds, cleanupSession } = await import('../e2e/cleanup.ts')
    expect(await chatIds()).toEqual([])
    await cleanupSession('missing')
    await writeFile(join(root, 'chats'), 'not a directory')
    await expect(chatIds()).rejects.toMatchObject({ code: 'ENOTDIR' })
    await mkdir(join(root, 'claude'))
    await writeFile(join(root, 'claude/projects'), 'not a directory')
    await expect(cleanupSession('missing')).rejects.toMatchObject({
      code: 'ENOTDIR',
    })
  } finally {
    vi.unstubAllEnvs()
    vi.resetModules()
    await rm(root, { recursive: true, force: true })
  }
})
