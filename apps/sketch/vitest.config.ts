import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: ['tests/unit/**/*.test.ts', 'server/**/*.test.ts'],
    // The tests read the Persian interface (English is the default otherwise).
    env: { VITE_SKETCH_LOCALE: 'fa' },
  },
})
