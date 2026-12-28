import { resolve } from 'node:path'

import react from '@vitejs/plugin-react'
import { defaultClientConditions } from 'vite'
import { defineConfig } from 'vitest/config'

const uiSrc = resolve(import.meta.dirname, '../ui/src')

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Test against @bonyad/ui's source (its "bonyad-source" export condition), not its build.
    conditions: ['bonyad-source', ...defaultClientConditions],
    // Imports inside the ui source use shadcn's `@/` alias; Ravand itself never does.
    alias: [{ find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` }],
  },
  test: {
    environment: 'jsdom',
    // A calendar is slow in jsdom when every package's tests run at once (the pre-push hook).
    testTimeout: 20_000,
    setupFiles: ['src/test/setup.ts'],
    passWithNoTests: true,
  },
})
