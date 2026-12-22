import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { createServer } from 'vite'
import { expect, test, vi } from 'vitest'

import { previewConfig } from '../../preview/vite.config.ts'

test("preview servers on separate ports cannot overwrite each other's optimized chunks", () => {
  const first = previewConfig({ port: 6036 })
  const second = previewConfig({ port: 6037 })
  expect(first.cacheDir).not.toBe(second.cacheDir)
  expect(previewConfig({ port: 6036 }).cacheDir).toBe(first.cacheDir)
})

test('a demos folder outside the repository still resolves the packages', async () => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'sketch-demos-')))
  const importer = join(root, 'demo/files/routes.tsx')
  mkdirSync(join(root, 'demo/files'), { recursive: true })
  writeFileSync(importer, '')
  vi.stubEnv('SKETCH_DEMOS_DIR', root)
  vi.resetModules()
  const config = await import('../../preview/vite.config.ts')
  const server = await createServer({
    ...config.previewConfig({ port: 6038, cacheDir: join(root, '.vite') }),
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
    logLevel: 'silent',
  })
  try {
    const missing: string[] = []
    for (const name of ['@bonyad/ravand/table', '@bonyad/ui/button', 'zod'])
      if (!(await server.pluginContainer.resolveId(name, importer)))
        missing.push(name)
    expect(missing).toEqual([])
  } finally {
    await server.close()
    vi.unstubAllEnvs()
    rmSync(root, { recursive: true, force: true })
  }
})
