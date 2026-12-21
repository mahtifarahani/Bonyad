import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const SKIP_DIRS = new Set([
  'node_modules',
  'dist',
  '.tanstack',
  'mocks',
  '__tests__',
  'test',
])

/** Every `.ts`/`.tsx` source file under `dir`, as paths relative to `dir` with `/` separators. */
export function sourceFiles(dir: string): string[] {
  const out: string[] = []
  const walk = (current: string) => {
    for (const name of readdirSync(current)) {
      const full = join(current, name)
      if (statSync(full).isDirectory()) {
        if (!SKIP_DIRS.has(name)) walk(full)
      } else if (
        /\.tsx?$/.test(name) &&
        !/\.(test|spec|stories)\.tsx?$/.test(name) &&
        !/\.gen\.ts$/.test(name) &&
        !name.endsWith('.d.ts')
      ) {
        out.push(relative(dir, full).split(sep).join('/'))
      }
    }
  }
  walk(dir)
  return out.sort()
}

export const readText = (path: string) => readFileSync(path, 'utf8')
