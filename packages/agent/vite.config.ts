import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Types are emitted by `tsc -p tsconfig.build.json`, dist/styles.css by scripts/build-css.mjs.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'] },
    sourcemap: true,
    rollupOptions: {
      external: (id) => !id.startsWith('.') && !id.startsWith('/'),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
