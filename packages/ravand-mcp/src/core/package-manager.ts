// Which package manager an app uses, so every command we print is one that runs there.
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

import { readText } from './files.js'

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun'

const LOCKFILES: Record<string, PackageManager> = {
  'pnpm-lock.yaml': 'pnpm',
  'package-lock.json': 'npm',
  'npm-shrinkwrap.json': 'npm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
}

/**
 * The app's package manager, from `packageManager` in package.json or the lockfile, in the app or the
 * workspace above it. `pnpm` when nothing says.
 *
 * @example
 * packageManager('/app') // 'npm', with a package-lock.json
 */
export function packageManager(appDir: string): PackageManager {
  const home = homedir()
  // A stray lockfile in the home folder says nothing about the app.
  for (let dir = resolve(appDir); dir !== home; dir = dirname(dir)) {
    const pkg = join(dir, 'package.json')
    const named =
      existsSync(pkg) &&
      /"packageManager"\s*:\s*"(npm|pnpm|yarn|bun)@/.exec(readText(pkg))?.[1]
    if (named) return named as PackageManager
    const lock = Object.keys(LOCKFILES).find((name) =>
      existsSync(join(dir, name)),
    )
    if (lock) return LOCKFILES[lock]!
    if (existsSync(join(dir, '.git')) || dirname(dir) === dir) break
  }
  return 'pnpm'
}

const EXEC = { npm: 'npx', pnpm: 'pnpm exec', yarn: 'yarn', bun: 'bunx' }
const ADD = {
  npm: 'npm install',
  pnpm: 'pnpm add',
  yarn: 'yarn add',
  bun: 'bun add',
}

const quote = (value: string) =>
  /^[\w@%+=:,./-]+$/.test(value)
    ? value
    : /["$`\\!]/.test(value)
      ? `'${value.replaceAll("'", "'\\''")}'`
      : `"${value}"`

/**
 * A `ravand` command for the app: with its own package manager when `@bonyad/ravand-mcp` is
 * installed there, else through npx, which every Node has.
 *
 * @example
 * ravandCommand(['add', 'panel', 'My shop'], '/app') // cd /app && pnpm exec ravand add panel "My shop"
 */
export function ravandCommand(args: string[], appDir?: string): string {
  const installed =
    appDir && existsSync(join(appDir, 'node_modules/@bonyad/ravand-mcp'))
  const run = installed
    ? `${EXEC[packageManager(appDir)]} ravand`
    : 'npx -y -p @bonyad/ravand-mcp ravand'
  return [
    ...(appDir ? ['cd', quote(appDir), '&&'] : []),
    run,
    ...args.map(quote),
  ].join(' ')
}

/** Copies MSW's worker into `public/`, with the app's own package manager. */
export const mswInit = (manager: PackageManager = 'pnpm') =>
  `${EXEC[manager]} msw init public --save`

/** `npm install -D a b`, `pnpm add a b`… */
export const addPackages = (
  manager: PackageManager,
  names: string[],
  dev = false,
) =>
  [ADD[manager], dev && (manager === 'bun' ? '-d' : '-D'), ...names]
    .filter(Boolean)
    .join(' ')
