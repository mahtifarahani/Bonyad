import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defaultClientConditions, defineConfig, type Plugin } from 'vite'

const demo = resolve(import.meta.dirname, '../demo')
const packages = resolve(import.meta.dirname, '../../packages')
const uiSrc = resolve(packages, 'ui/src')
/** The DX versions, at the same paths as the files of packages/ui/src they replace. */
const dxSrc = resolve(import.meta.dirname, 'src/ui')

/**
 * Runs apps/demo's own pages with DX's components: any file of @bonyad/ui that also exists in
 * src/ui is read from there. A component DX doesn't have stays Bonyad's, on DX's tokens.
 */
function dxComponents(): Plugin {
  return {
    name: 'dx-components',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      const next = { ...options, skipSelf: true }
      const inUi = importer?.startsWith(uiSrc) || importer?.startsWith(dxSrc)
      if (source.startsWith('@/')) {
        const path = source.slice(2)
        if (!inUi)
          return this.resolve(resolve(demo, 'src', path), importer, next)
        const own = await this.resolve(resolve(dxSrc, path), importer, next)
        if (own && existsSync(own.id)) return own
        return this.resolve(resolve(uiSrc, path), importer, next)
      }
      // A package the DX files import is a dependency of packages/ui, not of this app.
      const from =
        importer?.startsWith(dxSrc) && !source.startsWith('.')
          ? resolve(uiSrc, 'lib/ui-strings.tsx')
          : importer
      const found = await this.resolve(source, from, next)
      if (!found?.id.startsWith(uiSrc)) return found
      const dx = resolve(dxSrc, relative(uiSrc, found.id))
      return existsSync(dx) ? dx : found
    },
  }
}

export default defineConfig({
  publicDir: resolve(demo, 'public'),
  plugins: [dxComponents(), react(), tailwindcss()],
  resolve: {
    conditions: ['ravand-source', 'bonyad-source', ...defaultClientConditions],
    dedupe: [
      'react',
      'react-dom',
      '@ui-sdk/react',
      '@ui-sdk/core',
      '@ebay/nice-modal-react',
      'sonner',
      'tailwind-variants',
    ],
  },
  server: { port: 5191 },
})
