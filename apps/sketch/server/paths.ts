import { existsSync, realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The path with the case on disk: `…/Bonyad` opens `…/bonyad` on a Mac, but isn't a prefix of its files. */
export const diskPath = (path: string) =>
  existsSync(path) ? realpathSync.native(path) : path

export const APP_ROOT = diskPath(
  resolve(dirname(fileURLToPath(import.meta.url)), '..'),
)
// The Bonyad repository: sketch sits at <repo>/apps/sketch.
export const REPO_ROOT = resolve(
  process.env.SKETCH_REPO_ROOT ?? resolve(APP_ROOT, '../..'),
)
export const DEMOS_DIR = resolve(
  process.env.SKETCH_DEMOS_DIR ?? join(APP_ROOT, 'demos'),
)
export const STATE_DIR = resolve(
  process.env.SKETCH_STATE_DIR ?? join(APP_ROOT, '.sketch'),
)
export const CLAUDE_DIR = join(STATE_DIR, 'claude')
export const SCAFFOLD_DIR = join(APP_ROOT, 'scaffold')
// The reference panel: apps/demo, a full Ravand panel whose modules demos copy the shape of.
export const PANEL_ROOT = resolve(
  process.env.PANEL_ROOT ?? join(REPO_ROOT, 'apps/demo'),
)
// The packages demos are built from: @bonyad/ui and @bonyad/ravand.
export const UI_DIR = join(REPO_ROOT, 'packages/ui')
export const RAVAND_DIR = join(REPO_ROOT, 'packages/ravand')
// Repo-relative folders the agent may read besides its demo.
export const PREVIEW_READ_ROOT = relative(REPO_ROOT, join(APP_ROOT, 'preview'))
export const READ_ROOTS = [
  PREVIEW_READ_ROOT,
  relative(REPO_ROOT, join(PANEL_ROOT, 'src')),
  relative(REPO_ROOT, join(UI_DIR, 'src')),
  relative(REPO_ROOT, join(RAVAND_DIR, 'src')),
  // The skills both packages ship to apps (list page, form, dialogs, routes, components, theme).
  relative(REPO_ROOT, join(UI_DIR, 'skills')),
  relative(REPO_ROOT, join(RAVAND_DIR, 'skills')),
  'docs',
] as const
// The agent rules both packages ship to apps; the prompt carries them verbatim.
export const PACKAGE_AGENTS = [
  join(UI_DIR, 'AGENTS.md'),
  join(RAVAND_DIR, 'AGENTS.md'),
] as const
// Bonyad's MCP servers (built by `pnpm build`), the agent's component and recipe docs.
export const BONYAD_MCP = {
  'bonyad-ui': join(REPO_ROOT, 'packages/ui-mcp/dist/index.js'),
  'bonyad-ravand': join(REPO_ROOT, 'packages/ravand-mcp/dist/index.js'),
} as const
/** The MCP servers whose file is missing: a chat would silently have no component and recipe docs. */
export const missingMcpServers = (
  servers: Record<string, string> = BONYAD_MCP,
) => Object.keys(servers).filter((name) => !existsSync(servers[name]!))
export function inside(root: string, abs: string): boolean {
  const rel = relative(root, abs)
  return rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel)
}
export function assertSessionId(id: string): string {
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(id))
    throw new Error('invalid session id')
  return id
}
export function demoDir(id: string): string {
  return join(DEMOS_DIR, assertSessionId(id))
}
export function chatDir(id: string): string {
  return join(STATE_DIR, 'chats', assertSessionId(id))
}
export function snapshotDir(id: string, turn: number): string {
  return join(STATE_DIR, 'snapshots', assertSessionId(id), String(turn))
}
export function snapsDir(id: string): string {
  return join(chatDir(id), 'snaps')
}
export function shotsDir(id: string): string {
  return join(chatDir(id), 'shots')
}
