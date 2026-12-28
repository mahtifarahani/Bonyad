// Which package manager an app uses, so every command a fix prints is one that runs there.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const LOCKFILES = {
  'pnpm-lock.yaml': 'pnpm',
  'package-lock.json': 'npm',
  'npm-shrinkwrap.json': 'npm',
  'yarn.lock': 'yarn',
  'bun.lock': 'bun',
  'bun.lockb': 'bun',
}
const ADD: Record<string, string> = {
  npm: 'npm install',
  yarn: 'yarn add',
  bun: 'bun add',
}

/** `packageManager` in package.json or the lockfile, in the app or its workspace; `pnpm` when nothing says. */
export function packageManager(appDir: string): string {
  const home = homedir()
  // A stray lockfile in the home folder says nothing about the app.
  for (let dir = resolve(appDir); dir !== home; dir = dirname(dir)) {
    const pkg = join(dir, 'package.json')
    const named =
      existsSync(pkg) &&
      /"packageManager"\s*:\s*"(npm|pnpm|yarn|bun)@/.exec(
        readFileSync(pkg, 'utf8'),
      )?.[1]
    if (named) return named
    const lock = Object.entries(LOCKFILES).find(([name]) =>
      existsSync(join(dir, name)),
    )
    if (lock) return lock[1]
    if (existsSync(join(dir, '.git')) || dirname(dir) === dir) break
  }
  return 'pnpm'
}

/** A fix written with pnpm (`pnpm add -D tailwindcss`) in the app's own package manager. */
export function inPackageManager(fix: string, manager: string): string {
  const add = ADD[manager]
  if (!add) return fix
  return fix
    .replace(/\bpnpm add -D\b/g, `${add} ${manager === 'bun' ? '-d' : '-D'}`)
    .replace(/\bpnpm add\b/g, add)
    .replace(
      /\bpnpm remove\b/g,
      manager === 'npm' ? 'npm uninstall' : `${manager} remove`,
    )
}
