// The app's Tailwind compiles the CSS, so styles and fonts ship as source.
import { cpSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..')
for (const dir of ['styles', 'fonts']) {
  cpSync(join(pkg, 'src', dir), join(pkg, 'dist', dir), {
    recursive: true,
    filter: (src) => !src.endsWith('.test.ts') && !src.endsWith('.test.tsx'),
  })
}
