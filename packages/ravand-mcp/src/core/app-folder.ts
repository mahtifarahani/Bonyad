// Is a folder surely not an app? A panel written there lands in the root of someone's monorepo.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { readText } from './files.js'

const APP_FILES = [
  'index.html',
  ...['ts', 'mts', 'js', 'mjs'].map((ext) => `vite.config.${ext}`),
]

/**
 * Why the scaffold must not write to `appDir`: it is the root of a workspace, and no app itself.
 * `undefined` for every other folder, an app inside a workspace included.
 *
 * @example
 * notAnApp('/repo') // '/repo is the root of a workspace (pnpm-workspace.yaml), not an app. …'
 */
export function notAnApp(appDir: string): string | undefined {
  const read = (name: string) =>
    existsSync(join(appDir, name)) ? readText(join(appDir, name)) : ''
  // A single app keeps pnpm's settings in this file too: only `packages` makes it a workspace.
  const why = /^packages\s*:/m.test(read('pnpm-workspace.yaml'))
    ? 'pnpm-workspace.yaml'
    : /"workspaces"\s*:\s*[[{]/.test(read('package.json'))
      ? '"workspaces" in package.json'
      : undefined
  if (!why || APP_FILES.some((name) => existsSync(join(appDir, name))))
    return undefined
  return `${appDir} is the root of a workspace (${why}), not an app. Nothing was written. Run the command in the app's own folder: cd <app folder> && …, or pass its source folder: --dir <app folder>/src.`
}
