import { cp, lstat, mkdir, readdir, rm } from 'node:fs/promises'
import { join, resolve } from 'node:path'

// Ancestors (demos/, .sketch/snapshots/<id>/) are created by sketch itself; checking them would break checkouts under a symlinked folder such as /tmp.
async function assertNoSymlink(path: string): Promise<void> {
  const absolute = resolve(path)
  try {
    if ((await lstat(absolute)).isSymbolicLink())
      throw new Error('symlink paths are not allowed')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
}

async function assertTree(path: string): Promise<void> {
  const info = await lstat(path)
  if (info.isSymbolicLink()) throw new Error('symlink paths are not allowed')
  if (info.isDirectory()) {
    for (const entry of await readdir(path)) await assertTree(join(path, entry))
  }
}

async function isDirectory(path: string): Promise<boolean> {
  try {
    return (await lstat(path)).isDirectory()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false
    throw error
  }
}

export async function snapshotTurn(demo: string, dest: string): Promise<void> {
  await assertNoSymlink(demo)
  await assertNoSymlink(dest)
  const exists = await isDirectory(demo)
  if (exists) await assertTree(demo)
  await rm(dest, { recursive: true, force: true })
  if (exists) await cp(demo, dest, { recursive: true })
  else await mkdir(dest, { recursive: true })
}

export async function restoreSnapshot(
  src: string,
  demo: string,
): Promise<void> {
  await assertNoSymlink(src)
  if (!(await isDirectory(src))) throw new Error('no snapshot')
  await assertNoSymlink(demo)
  await assertTree(src)
  await rm(demo, { recursive: true, force: true })
  await cp(src, demo, { recursive: true })
}

export async function listDemoFiles(demo: string): Promise<string[]> {
  await assertNoSymlink(demo)
  if (!(await isDirectory(demo))) return []
  const files: string[] = []
  async function visit(dir: string, prefix: string): Promise<void> {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const relative = prefix + entry.name
      if (entry.isDirectory())
        await visit(join(dir, entry.name), relative + '/')
      else files.push(relative)
    }
  }
  await visit(demo, '')
  return files.sort()
}
