import { lstatSync, realpathSync } from 'node:fs'
import { stat, unlink } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve } from 'node:path'

import { ToolError } from '../errors.ts'
import { inside, PREVIEW_READ_ROOT, READ_ROOTS } from '../paths.ts'

export const MAX_WRITE_BYTES = 262_144

export interface DemoScope {
  repoRoot: string
  demo: string
}

function exists(p: string): boolean {
  try {
    lstatSync(p)
    return true
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
}

function guarded(scope: DemoScope, input: string, write: boolean): string {
  // The path the demo itself imports MiniPanel from.
  const p = input.replace(/^\.\.\/\.\.\/preview(?=\/|$)/, PREVIEW_READ_ROOT)
  if (!p || p.includes('\0') || isAbsolute(p))
    throw new ToolError(`path must be relative: ${p}`)
  if (p.split('/').includes('..'))
    throw new ToolError(`path leaves its folder: ${p}`)
  const readRoot = READ_ROOTS.find(
    (root) => p === root || p.startsWith(`${root}/`),
  )
  if (readRoot && write) throw new ToolError(`read-only: ${p}`)
  if (!readRoot && /^(apps|packages)(\/|$)/.test(p))
    throw new ToolError(`path is outside the readable folders: ${p}`)
  const root = readRoot
    ? resolve(scope.repoRoot, readRoot)
    : resolve(scope.demo)
  const abs = readRoot ? resolve(scope.repoRoot, p) : resolve(root, p)
  return checkedPath(root, abs, p)
}

function checkedPath(root: string, abs: string, p: string): string {
  if (!inside(root, abs)) throw new ToolError(`path leaves its folder: ${p}`)
  let ancestor = abs
  while (!exists(ancestor)) ancestor = dirname(ancestor)
  // A new demo directory is allowed; compare against its nearest existing parent.
  let rootAncestor = root
  while (!exists(rootAncestor)) rootAncestor = dirname(rootAncestor)
  const realRoot = resolve(
    realpathSync(rootAncestor),
    relative(rootAncestor, root),
  )
  try {
    if (
      !inside(
        realRoot,
        resolve(realpathSync(ancestor), relative(ancestor, abs)),
      )
    ) {
      throw new ToolError(`path resolves outside its folder: ${p}`)
    }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT')
      throw new ToolError(`path resolves outside its folder: ${p}`)
    throw error
  }
  return abs
}

export function resolveWrite(scope: DemoScope, p: string): string {
  return guarded(scope, p, true)
}
export function displayPath(scope: DemoScope, abs: string): string {
  return relative(
    inside(resolve(scope.demo), abs) ? scope.demo : scope.repoRoot,
    abs,
  )
}

export async function resolveAbsolute(
  input: string,
  o: {
    demo: string
    repoRoot: string
    write: boolean
    extraReadRoots?: string[]
  },
): Promise<string> {
  if (!input || input.includes('\0'))
    throw new ToolError(`path must be relative: ${input}`)
  if (input.split('/').includes('..'))
    throw new ToolError(`path leaves its folder: ${input}`)
  const abs = resolve(o.demo, input)
  if (inside(resolve(o.demo), abs)) {
    const path = checkedPath(resolve(o.demo), abs, input)
    // A model that drifts from the request starts with files a panel does not have (Cargo.toml).
    if (o.write && !/\.tsx?$/.test(abs))
      throw new ToolError(
        `a demo is only .ts and .tsx files: ${input}. Do only what the person asked; if that is done, end the turn with the summary`,
      )
    return path
  }
  for (const root of [
    ...READ_ROOTS.map((root) => resolve(o.repoRoot, root)),
    ...(o.extraReadRoots ?? []).map((root) => resolve(root)),
  ]) {
    if (inside(root, abs)) {
      if (o.write)
        throw new ToolError(`read-only: ${relative(o.repoRoot, abs)}`)
      return checkedPath(root, abs, input)
    }
  }
  // Name the folders, so a model that searched the repository root retries in the right place.
  throw new ToolError(
    `path is outside the readable folders: ${input}. Readable: your folder and ${READ_ROOTS.map((root) => resolve(o.repoRoot, root)).join(', ')}`,
  )
}

export async function deleteFile(scope: DemoScope, p: string): Promise<string> {
  const abs = resolveWrite(scope, p)
  if (!(await stat(abs)).isFile()) throw new ToolError(`not a file: ${p}`)
  await unlink(abs)
  return `deleted ${displayPath(scope, abs)}`
}
