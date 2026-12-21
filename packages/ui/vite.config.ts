import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const src = resolve(import.meta.dirname, 'src')

// Every component, hook and lib file is its own entry (one subpath each).
const entryDirs = ['components/ui', 'components/bonyad', 'hooks', 'lib']
const entries = entryDirs.flatMap((dir) => {
  try {
    return readdirSync(resolve(src, dir))
      .filter(
        (file) => /\.tsx?$/.test(file) && !/\.(test|stories)\./.test(file),
      )
      .map((file) => resolve(src, dir, file))
  } catch {
    return []
  }
})

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': src },
  },
  build: {
    lib: { entry: entries, formats: ['es'] },
    sourcemap: true,
    minify: false,
    emptyOutDir: true,
    rolldownOptions: {
      // Bundle only our own source; every package import stays external.
      external: (id) =>
        !id.startsWith('.') &&
        !id.startsWith('/') &&
        !id.startsWith('@/') &&
        !id.startsWith('\0'),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
