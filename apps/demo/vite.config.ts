import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig, type Plugin } from 'vite'

const src = resolve(import.meta.dirname, 'src')
const uiSrc = resolve(import.meta.dirname, '../../packages/ui/src')

/**
 * `@/` means two things here: the demo's own `src/`, and — inside @bonyad/ui's source, which the
 * demo runs directly — the ui package's `src/` (shadcn's alias). Resolve by importer.
 */
function atAlias(): Plugin {
  return {
    name: 'bonyad-demo-at-alias',
    enforce: 'pre',
    resolveId(source, importer, options) {
      if (!source.startsWith('@/')) return null
      const base = importer?.startsWith(uiSrc) ? uiSrc : src
      return this.resolve(resolve(base, source.slice(2)), importer, {
        ...options,
        skipSelf: true,
      })
    },
  }
}

export default defineConfig({
  plugins: [
    atAlias(),
    // `__layout.tsx` marks a folder's layout route.
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routeToken: '__layout',
    }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    // Run the packages' TypeScript source (their "ravand-source", "bonyad-source" and "agent-source"
    // export conditions), so the demo always runs the package code being edited.
    conditions: [
      'ravand-source',
      'bonyad-source',
      'agent-source',
      ...defaultClientConditions,
    ],
    // CSS @import ignores export conditions; point the two stylesheets at the sources too.
    alias: {
      '@bonyad/ui/styles.css': resolve(uiSrc, 'styles/index.css'),
      '@bonyad/ravand/styles.css': resolve(
        import.meta.dirname,
        '../../packages/ravand/src/styles.css',
      ),
    },
    dedupe: [
      'react',
      'react-dom',
      '@ui-sdk/react',
      '@ui-sdk/core',
      '@ebay/nice-modal-react',
      'sonner',
    ],
  },
  server: { port: 5190 },
})
