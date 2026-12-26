import { join, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig } from 'vite'

import { RAVAND_DIR, REPO_ROOT, UI_DIR } from '../server/paths.ts'

const shellSrc = fileURLToPath(new URL('.', import.meta.url))
const uiSrc = join(UI_DIR, 'src')

export default defineConfig({
  root: shellSrc,
  cacheDir: process.env.SKETCH_STATE_DIR
    ? join(
        process.env.SKETCH_STATE_DIR,
        `vite-shell-${process.env.SKETCH_PORT}`,
      )
    : undefined,
  plugins: [
    {
      // `@/` is the shell's src/, except inside @bonyad/ui's source, where it is shadcn's alias
      // for packages/ui/src (the same importer trick as apps/demo and the preview).
      name: 'sketch-shell-at-alias',
      enforce: 'pre',
      resolveId(source, importer, options) {
        if (!source.startsWith('@/') || !importer) return null
        const file = importer.split('?')[0]!
        const base = file.startsWith(uiSrc + sep) ? uiSrc : shellSrc
        return this.resolve(join(base, source.slice(2)), importer, {
          ...options,
          skipSelf: true,
        })
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    // Run @bonyad/ravand's and @bonyad/ui's TypeScript source, as apps/demo does.
    conditions: ['ravand-source', 'bonyad-source', ...defaultClientConditions],
    alias: [
      // CSS @import ignores export conditions; point the stylesheets at the sources too.
      {
        find: '@bonyad/ui/styles.css',
        replacement: join(uiSrc, 'styles/index.css'),
      },
      {
        find: '@bonyad/ravand/styles.css',
        replacement: join(RAVAND_DIR, 'src/styles.css'),
      },
    ],
    dedupe: [
      'react',
      'react-dom',
      '@ui-sdk/react',
      '@ui-sdk/core',
      'sonner',
      '@tanstack/react-query',
      '@tanstack/react-router',
    ],
  },
  server: { fs: { allow: [REPO_ROOT] } },
  build: {
    outDir: fileURLToPath(new URL('../dist/shell', import.meta.url)),
    emptyOutDir: true,
  },
  appType: 'spa',
})
