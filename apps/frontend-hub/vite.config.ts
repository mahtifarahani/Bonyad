import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig } from 'vite'

const root = resolve(import.meta.dirname, '../..')
const uiSrc = resolve(root, 'packages/ui/src')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Run @bonyad/ui's source (its "bonyad-source" export condition), like the demo and Storybook.
    conditions: ['bonyad-source', ...defaultClientConditions],
    alias: [
      {
        find: '@bonyad/ui/styles.css',
        replacement: resolve(uiSrc, 'styles/index.css'),
      },
      // Imports inside the ui source use shadcn's `@/`; the hub itself never does.
      { find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` },
    ],
    dedupe: ['react', 'react-dom', '@ui-sdk/react', '@ui-sdk/core'],
  },
  // The hub shows files from the whole repo (READMEs, docs/, the demo's recipes).
  server: { port: 5180, fs: { allow: [root] } },
  preview: { port: 5180 },
})
