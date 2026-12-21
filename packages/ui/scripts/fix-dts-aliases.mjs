// tsc keeps the `@/` path alias in emitted .d.ts files; consumers can't resolve
// it, so rewrite each `@/x` to a relative path inside dist.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )

let changed = 0
for (const file of walk(dist).filter((f) => f.endsWith('.d.ts'))) {
  const source = readFileSync(file, 'utf8')
  const fixed = source.replace(/(["'])@\/([^"']+)\1/g, (_, quote, target) => {
    let path = relative(dirname(file), join(dist, target))
    if (!path.startsWith('.')) path = `./${path}`
    return `${quote}${path}${quote}`
  })
  if (fixed !== source) {
    writeFileSync(file, fixed)
    changed++
  }
}
console.log(`fix-dts-aliases: rewrote ${changed} declaration files`)
