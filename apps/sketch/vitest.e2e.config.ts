import { mkdirSync, mkdtempSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

import { e2ePort } from './tests/e2e/ports.ts'

e2ePort(6031)
const parent = fileURLToPath(new URL('./.e2e/', import.meta.url))
mkdirSync(parent, { recursive: true })
const root = mkdtempSync(join(parent, 'run-'))
const env = {
  SKETCH_E2E_ROOT: root,
  // Keep legacy provenance paths (demos/<id>/../../.sketch) inside this run too.
  SKETCH_STATE_DIR: join(root, '.sketch'),
  SKETCH_DEMOS_DIR: join(root, 'demos'),
  // The tests read the Persian interface (English is the default otherwise).
  VITE_SKETCH_LOCALE: 'fa',
}
Object.assign(process.env, env)

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/e2e/**/*.test.ts'],
    testTimeout: 180_000,
    hookTimeout: 180_000,
    fileParallelism: false,
    env,
    globalSetup: ['./tests/e2e/global-setup.ts'],
  },
})
