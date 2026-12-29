// Scaffolding into an app on disk: what the panel already says (language, routing, layout, mocks)
// isn't asked again, and a step whose file still has the shape the scaffold wrote is done as an edit.
// Reads only. The CLI writes the result, the MCP tool shows it.
import { existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { mergeAgentsMd } from './agents-md.js'
import { panelLocale, stripComments } from './check.js'
import { readText, sourceFiles } from './files.js'
import { packageManager } from './package-manager.js'
import { packagesNote, requiredPackages } from './scaffold-panel.js'
import {
  scaffold,
  type ScaffoldOptions,
  type ScaffoldResult,
} from './scaffold.js'

export interface PanelEdit {
  /** Relative to `src/`, like a `ScaffoldFile`. */
  path: string
  /** The whole file after the edit. */
  code: string
  /** The parts that change, in order: each `from` is in the file once. */
  changes: { from: string; to: string }[]
  /** What the edit does, e.g. `added 'orders.read' to Permission`. */
  summary: string
}

export interface PanelScaffoldResult extends ScaffoldResult {
  /** Edits to files the panel already has. */
  edits: PanelEdit[]
}

const read = (path: string) =>
  existsSync(path) ? readText(path).replaceAll('\r\n', '\n') : undefined

/**
 * How the panel declares its routes: `file` with TanStack's generated route tree, `code` with
 * `createRootRoute` in the app's own code, `undefined` when there is no router yet.
 *
 * @example
 * panelRouting('/app/src') // 'code'
 */
export function panelRouting(srcDir: string): 'file' | 'code' | undefined {
  if (!existsSync(srcDir)) return undefined
  if (existsSync(join(srcDir, 'routes/__root.tsx'))) return 'file'
  const code = sourceFiles(srcDir).map((file) =>
    stripComments(readText(join(srcDir, file))),
  )
  if (code.some((text) => /['"][^'"\n]*\brouteTree\.gen['"]/.test(text)))
    return 'file'
  return code.some((text) => /\bcreateRootRoute(?:WithContext)?\b/.test(text))
    ? 'code'
    : undefined
}

/** The id of the protected layout, when it isn't `(app)` and there is only one. */
function panelLayout(srcDir: string, routing: 'file' | 'code') {
  if (routing === 'code') {
    const routes = read(join(srcDir, 'modules/Panel/routes.tsx')) ?? ''
    return /\bpanelRoute = createRoute\(\{[^}]*?\bid: '([^'\n]+)'/.exec(
      routes,
    )?.[1]
  }
  const dir = join(srcDir, 'routes')
  if (!existsSync(dir)) return undefined
  const layouts = readdirSync(dir).filter((name) =>
    read(join(dir, name, '__layout.tsx'))?.includes('guard('),
  )
  return layouts.length === 1 ? layouts[0] : undefined
}

/** `from` → `to` once each; `undefined` when a `from` isn't in the text exactly once. */
function apply(text: string, changes: PanelEdit['changes']) {
  let code = text
  for (const { from, to } of changes) {
    if (code.split(from).length !== 2) return undefined
    code = code.replace(from, () => to)
  }
  return code
}

const LITERAL = `(?:'[^'\\n]+'|"[^"\\n]+")`
const UNION = new RegExp(
  `export type Permission =\\s*\\|?\\s*(${LITERAL}(?:\\s*\\|\\s*${LITERAL})*)`,
)
const GRANTED = new RegExp(
  `(const granted = new Set<Permission>\\(\\[)(\\s*(?:${LITERAL}\\s*,\\s*)*(?:${LITERAL}\\s*)?)\\]\\)`,
)

const literals = (text: string) =>
  [...text.matchAll(/'([^'\n]+)'|"([^"\n]+)"/g)].map((m) => (m[1] ?? m[2])!)

/** Adds the permissions to `auth.ts`: `true` when they are there, `undefined` for another shape. */
function permissionsEdit(
  text: string | undefined,
  names: string[],
): PanelEdit | true | undefined {
  const union = text && UNION.exec(text)
  const granted = text && GRANTED.exec(text)
  if (!union || !granted) return undefined
  // `'a' | 'b' | Other`, or a comment between the members: not the scaffold's.
  const rest = text.slice(union.index + union[0].length)
  if (/^\s*[|&[]/.test(stripComments(rest)) || /^[ \t]*\/[/*]/.test(rest))
    return undefined
  const quote = union[1]!.startsWith('"') ? '"' : "'"
  const q = (name: string) => `${quote}${name}${quote}`

  const known = literals(union[1]!)
  const allowed = literals(granted[2]!)
  const all = [...known, ...names.filter((name) => !known.includes(name))]
  const can = [...allowed, ...names.filter((name) => !allowed.includes(name))]
  if (all.length === known.length && can.length === allowed.length) return true

  const line = `export type Permission = ${all.map(q).join(' | ')}`
  const set = `${granted[1]}${can.map(q).join(', ')}])`
  const changes = [
    {
      from: union[0],
      to:
        line.length <= 80 && !union[0].includes('\n')
          ? line
          : `export type Permission =\n  | ${all.map(q).join('\n  | ')}`,
    },
    {
      from: granted[0],
      to:
        set.length <= 80 && !granted[0].includes('\n')
          ? set
          : `${granted[1]}\n${can.map((name) => `  ${q(name)},\n`).join('')}])`,
    },
  ].filter(({ from, to }) => from !== to)
  const code = apply(text, changes)
  return code === undefined
    ? undefined
    : {
        path: 'modules/Panel/auth.ts',
        code,
        changes,
        summary: `added ${names.map((name) => `'${name}'`).join(' and ')} to Permission and granted ${names.length > 1 ? 'them' : 'it'}`,
      }
}

/** Puts a code-routed feature beside the others under `panelRoute`. */
function routesEdit(
  srcDir: string,
  { name, from }: { name: string; from: string },
): PanelEdit | true | undefined {
  const panel = read(join(srcDir, 'modules/Panel/routes.tsx'))
  const text = read(join(srcDir, 'router.ts'))
  if (!text || !panel || !/\bexport const panelRoute\b/.test(panel))
    return undefined
  const OPEN = 'panelRoute.addChildren(['
  const start = text.indexOf(OPEN)
  if (start === -1 || text.indexOf(OPEN, start + 1) !== -1) return undefined
  let depth = 1
  let end = start + OPEN.length
  for (; end < text.length; end++) {
    if (text[end] === '[') depth++
    else if (text[end] === ']' && --depth === 0) break
  }
  const list = text.slice(start + OPEN.length, end)
  // Names, `.addChildren([…])` and commas only: a comment or a spread is somebody's own shape.
  if (depth || !/^[\w\s,.()[\]]*$/.test(list) || list.includes('...'))
    return undefined
  if (new RegExp(`\\b${name}\\b`).test(list)) return true

  const imports = [
    ...text.matchAll(/^import\b[^'"]*(['"])[^'"\n]+\1(;?)[ \t]*$/gm),
  ]
  const last = imports.at(-1)
  if (!last || last.index > start) return undefined
  const items = list.trim().replace(/,$/, '')
  const inline = `${OPEN}${items ? `${items}, ` : ''}${name}])`
  const indent = /^[ \t]*/.exec(
    text.slice(text.lastIndexOf('\n', start) + 1),
  )![0]
  const changes = [
    {
      from: last[0],
      to: `${last[0]}\nimport { ${name} } from ${last[1]}${from}${last[1]}${last[2]}`,
    },
    {
      from: `${OPEN}${list}])`,
      to:
        list.includes('\n') || indent.length + inline.length + 1 > 80
          ? list.includes('\n')
            ? `${OPEN}${list.trimEnd().replace(/,$/, '')},\n${indent}  ${name},\n${indent}])`
            : `${OPEN}\n${[...items.split(/,\s*(?![^(]*\))/), name]
                .filter(Boolean)
                .map((item) => `${indent}  ${item},\n`)
                .join('')}${indent}])`
          : inline,
    },
  ]
  const code = apply(text, changes)
  return code === undefined
    ? undefined
    : {
        path: 'router.ts',
        code,
        changes,
        summary: `added ${name} to panelRoute's children`,
      }
}

const exportsName = (text: string, name: string) =>
  new RegExp(
    `\\bexport\\s+(?:async\\s+)?(?:const|function)\\s+${name}\\b`,
  ).test(text)

/** True when an ancestor folder above `appDir` is a workspace root. */
function inWorkspace(appDir: string): boolean {
  let dir = dirname(resolve(appDir))
  for (;;) {
    const ws = join(dir, 'pnpm-workspace.yaml')
    if (existsSync(ws) && /^packages\s*:/m.test(readText(ws))) return true
    const pkg = join(dir, 'package.json')
    if (existsSync(pkg) && /"workspaces"\s*:\s*[[{]/.test(readText(pkg)))
      return true
    if (existsSync(join(dir, '.git')) || dirname(dir) === dir) return false
    dir = dirname(dir)
  }
}

const TEMPLATE_FILES = new Set(['../index.html', '../tsconfig.json'])

/**
 * `scaffold()` for an app on disk: the language, the routing and the layout come from its panel
 * unless `options` say them, and the steps it can do safely come back as `edits` instead of notes.
 *
 * @example
 * const { files, edits, notes } = scaffoldInApp({ feature: 'Orders', kinds: ['list'] }, '/app/src')
 */
export function scaffoldInApp(
  options: ScaffoldOptions,
  srcDir: string,
): PanelScaffoldResult {
  if (options.kinds.includes('panel')) {
    const appDir = join(srcDir, '..')
    const result = scaffold({
      ...options,
      packageManager: options.packageManager ?? packageManager(appDir),
    })
    let files = inWorkspace(appDir)
      ? result.files.filter((f) => f.path !== '../pnpm-workspace.yaml')
      : result.files
    const existingAgents = read(join(srcDir, '../AGENTS.md'))
    if (existingAgents !== undefined) {
      const agentsFile = files.find((f) => f.path === '../AGENTS.md')
      files = files.filter((f) => f.path !== '../AGENTS.md')
      const merged = agentsFile
        ? mergeAgentsMd(existingAgents, agentsFile.code)
        : undefined
      return {
        ...result,
        files,
        edits: merged
          ? [
              {
                path: '../AGENTS.md',
                code: merged.code,
                changes: [merged.change],
                summary: merged.summary,
              },
            ]
          : [],
      }
    }
    return { ...result, files, edits: [] }
  }

  const routing = options.routing ?? panelRouting(srcDir) ?? 'file'
  const mocks = read(join(srcDir, 'mocks/handlers/index.ts')) ?? ''
  const client = options.client ?? '@/modules/API/client'
  const result = scaffold({
    ...options,
    locale: options.locale ?? panelLocale(srcDir),
    routing,
    layout: options.layout ?? panelLayout(srcDir, routing),
    // The folder registers every handler file by itself.
    mocks: options.mocks ?? /\bimport\.meta\.glob\b/.test(mocks),
  })

  const edits: PanelEdit[] = []
  const done = new Set<string | undefined>()
  const settle = (note: string | undefined, edit?: PanelEdit | true) => {
    if (!edit) return
    done.add(note)
    if (edit !== true) edits.push(edit)
  }
  const { steps } = result
  settle(
    steps.permissions,
    permissionsEdit(
      read(join(srcDir, 'modules/Panel/auth.ts')),
      result.permissions,
    ),
  )
  if (result.routes) settle(steps.routes, routesEdit(srcDir, result.routes))
  if (
    /\btrailingSlash:\s*'preserve'/.test(read(join(srcDir, 'router.ts')) ?? '')
  )
    done.add(steps.trailingSlash)

  const api = client.startsWith('@/')
    ? read(join(srcDir, `${client.slice(2)}.ts`))
    : undefined
  if (
    api &&
    exportsName(api, 'request') &&
    (!options.kinds.includes('list') || exportsName(api, 'toSearchParams'))
  )
    done.add(steps.client)

  return {
    ...result,
    edits,
    notes: result.notes.filter((note) => !done.has(note)),
  }
}

/**
 * The notes of a new panel that are still to do in the app, once its files are written: no word
 * about the mock worker, the project files or the packages that are there already.
 *
 * @param kept the project files (`../index.html`) that were there before and stay as they were
 */
export function panelNotesLeft(
  { notes, steps }: ScaffoldResult,
  srcDir: string,
  kept: string[],
  routing: 'file' | 'code' = 'file',
): string[] {
  const app = join(srcDir, '..')
  const pkg = JSON.parse(read(join(app, 'package.json')) ?? '{}') as Record<
    string,
    Record<string, string> | undefined
  >
  const has = (name: string) =>
    !!(pkg.dependencies?.[name] ?? pkg.devDependencies?.[name])
  const required = requiredPackages(routing)
  const missing = {
    dependencies: required.dependencies.filter((name) => !has(name)),
    devDependencies: required.devDependencies.filter((name) => !has(name)),
  }
  return notes.flatMap((note) => {
    if (note === steps.mockWorker)
      return existsSync(join(app, 'public/mockServiceWorker.js')) ? [] : [note]
    if (note === steps.projectFiles)
      return kept.some((path) => TEMPLATE_FILES.has(path)) ? [note] : []
    if (note === steps.packages)
      return missing.dependencies.length || missing.devDependencies.length
        ? [packagesNote(missing, packageManager(app))]
        : []
    return [note]
  })
}
