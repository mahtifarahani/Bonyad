import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig } from 'vite'

const root = resolve(import.meta.dirname, '../..')
const uiSrc = resolve(root, 'packages/ui/src')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    conditions: ['bonyad-source', ...defaultClientConditions],
    alias: [
      {
        find: '@bonyad/ui/styles.css',
        replacement: resolve(uiSrc, 'styles/index.css'),
      },
      { find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` },
    ],
    dedupe: ['react', 'react-dom', '@base-ui/react'],
  },
  server: { port: 5185, fs: { allow: [root] } },
  preview: { port: 5185 },
})
