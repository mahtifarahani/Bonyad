import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// One entry per module; each becomes a subpath export (`@bonyad/ravand/<module>`).
const modules = ['app', 'router', 'table', 'form', 'layouts', 'dialog', 'agent']

// Types are emitted by `tsc -p tsconfig.build.json` (see the build script).
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: Object.fromEntries(
        modules.map((name) => [`${name}/index`, `src/${name}/index.ts`]),
      ),
      formats: ['es'],
    },
    sourcemap: true,
    rollupOptions: {
      // Bundle only our own source; every package import is a peer.
      external: (id) => !id.startsWith('.') && !id.startsWith('/'),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
