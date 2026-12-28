import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig } from 'vite'

const root = resolve(import.meta.dirname, '../..')
const uiSrc = resolve(root, 'packages/ui/src')

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // `bonyad-source` makes @bonyad/ui/<name> resolve to the package source, so
    // stories update without rebuilding the package; `ravand-source` does it for Ravand.
    conditions: ['bonyad-source', 'ravand-source', ...defaultClientConditions],
    alias: [
      {
        find: '@bonyad/ui/styles.css',
        replacement: resolve(uiSrc, 'styles/index.css'),
      },
      // Imports inside the ui source use shadcn's `@/` alias.
      { find: /^@\/(.*)$/, replacement: `${uiSrc}/$1` },
      // A few shadcn examples import Next.js; plain elements stand in for them.
      {
        find: 'next/image',
        replacement: resolve(import.meta.dirname, 'src/shims/next-image.tsx'),
      },
      {
        find: 'next/link',
        replacement: resolve(import.meta.dirname, 'src/shims/next-link.tsx'),
      },
    ],
    dedupe: [
      'react',
      'react-dom',
      'sonner',
      '@tanstack/react-query',
      '@ui-sdk/react',
      '@ui-sdk/core',
    ],
  },
  server: { fs: { allow: [root] } },
})
