// Which app `ravand check <paths…>` checks, and which of its files.
import { existsSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

/** What to pass to `check(srcDir, files)`. */
export interface CheckTargets {
  /** The app's source root (`src/`, or `app/`). */
  srcDir: string
  /** Paths relative to `srcDir` (files or folders); `undefined` checks every file. */
  files?: string[]
}

const isDir = (path: string) => statSync(path).isDirectory()

/** The nearest `src/` (or a package's `app/`) at or above `path`, if any. */
function sourceRoot(path: string): string | undefined {
  for (let dir = path; ; dir = dirname(dir)) {
    const name = basename(dir)
    if (name === 'src') return dir
    if (name === 'app' && existsSync(join(dirname(dir), 'package.json')))
      return dir
    if (dirname(dir) === dir) return undefined
  }
}

/**
 * Resolves the paths given to `ravand check` to one app's source root and the files to check.
 *
 * - The app folder (with `src/`), `src/` itself, or a folder outside any `src/`: all of it.
 * - Folders or files inside `src/` (`src/modules/Users src/modules/Groups`): only those, checked
 *   with paths relative to `src/` so rules like `http-client` still see `modules/Users/api.ts`.
 *
 * No path means the current directory. Every path must belong to the same app.
 *
 * @example
 * const { srcDir, files } = resolveCheckTargets(['src/modules/Users', 'src/modules/Groups'])
 * check(srcDir, files)
 */
export function resolveCheckTargets(
  paths: string[],
  cwd: string = process.cwd(),
): CheckTargets {
  if (!paths.length) paths = ['.']
  let srcDir: string | undefined
  let whole = false
  const files: string[] = []
  for (const given of paths) {
    const path = resolve(cwd, given)
    if (!existsSync(path))
      throw new Error(
        `Path not found: "${given}". Pass the app folder (containing src/), or folders and files inside src/.`,
      )
    const directory = isDir(path)
    const app = directory && existsSync(join(path, 'src'))
    const folder = directory ? path : dirname(path)
    const root = app ? join(path, 'src') : (sourceRoot(folder) ?? folder)
    if (srcDir !== undefined && srcDir !== root)
      throw new Error(
        `"${given}" is outside ${srcDir}: check one app at a time (run ravand check once per app).`,
      )
    srcDir = root
    const inside = app ? '' : relative(root, path).split(sep).join('/')
    if (!inside) whole = true
    else files.push(inside)
  }
  return whole ? { srcDir: srcDir! } : { srcDir: srcDir!, files }
}
