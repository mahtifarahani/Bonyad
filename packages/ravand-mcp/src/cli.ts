#!/usr/bin/env node
// `ravand`: the same scaffold and check the MCP server runs, for people.
//
//   ravand add <list|form|dialog|tabs>... <Feature> [--title «…»] [--item-title «…»] [--layout <id>] [--client <import>] [--api-prefix <prefix>] [--locale <bcp47>] [--routing file|code] [--dir src] [--dry-run] [--force]
//   ravand check [paths...] [--json]
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path'

import { notAnApp } from './core/app-folder.js'
import { check, formatCheck } from './core/check.js'
import { panelNotesLeft, scaffoldInApp } from './core/in-panel.js'
import {
  SCAFFOLD_KINDS,
  type ScaffoldFile,
  type ScaffoldKind,
} from './core/scaffold.js'
import { formatSmoke, smoke } from './core/smoke.js'
import { resolveCheckTargets } from './core/targets.js'

const ADD_USAGE = `Usage:
  ravand add panel [<name>] [--locale <bcp47>] [--layout <id>] [--routing file|code] [--dir src] [--dry-run] [--force]
  ravand add <list|form|dialog|tabs>... <Feature> [options]

Writes a starter panel (panel) or a feature module (src/modules/<Feature>/) and its routes.
In a panel that still has the starter's files it also adds the feature's permissions
(src/modules/Panel/auth.ts), code-based routes (src/router.ts) and mock data (src/mocks/handlers/).
Run it in the app's folder: it writes nothing in the root of a workspace.

Options:
  --title <t>           List/menu title (default: the feature name), or the panel's name
  --item-title <t>      Name of one item (default: the singular feature name)
  --layout <id>         Protected layout route group (default: the panel's, else (app))
  --client <import>     Module exporting request and toSearchParams (default: @/modules/API/client)
  --api-prefix <p>      Prefix of the paths api.ts requests (default: /api). Pass "" when the
                        client's base URL already ends in /api, or e.g. /v1
  --locale <bcp47>      BCP 47 locale, e.g. fa-IR, en-US, de-DE, ar-EG (fa/en short forms work;
                        default: the panel's own <RavandProvider locale>; for a new panel en,
                        or fa when --title is Persian)
  --routing file|code   File-based routes, or code-based ones (default: the panel's own; file for a new one)
  --dir <src>           The app's source folder (default: src), e.g. apps/admin/src
  --dry-run             Print the files instead of writing them
  --force               Overwrite existing files (never package.json, .gitignore, pnpm-workspace.yaml, AGENTS.md, index.html or tsconfig.json)
  -h, --help            Show this help`

const CHECK_USAGE = `Usage: ravand check [paths...] [--json]

Runs the Ravand structure rules. Each path is the app (the folder with src/), its src/, or
folders and files inside src/ (e.g. src/modules/Users src/modules/Groups). Default: the
current directory. Exits 1 when there are problems.

Options:
  --json                Print the result as JSON
  -h, --help            Show this help`

const SMOKE_USAGE = `Usage: ravand smoke [appDir] [--url <url>] [--no-save] [--json]

Opens every route and tab of a running or built panel in headless Chromium (desktop and phone),
then saves each edit form unchanged against the localhost mock API. Reports facts only.
Refuses to save against anything that is not a localhost mock API. Exits 1 when findings exist.

Options:
  --url <url>           Connect to an already-running panel instead of serving dist/
  --no-save             Skip saving edit forms
  --json                Print the result as JSON
  -h, --help            Show this help`

const USAGE = `Usage:
  ravand add panel [<name>] [--locale <bcp47>] [--routing file|code]
  ravand add <${SCAFFOLD_KINDS.filter((kind) => kind !== 'panel').join('|')}>... <Feature> [--title <t>] [--item-title <t>] [--layout <id>] [--client <import>] [--api-prefix <prefix>] [--locale <bcp47>] [--routing file|code] [--dir src] [--dry-run] [--force]
  ravand check [paths...] [--json]
  ravand smoke [appDir] [--url <url>] [--no-save] [--json]

Run ravand <command> --help for details.`

const VALUE_FLAGS = [
  'title',
  'item-title',
  'dir',
  'layout',
  'client',
  'api-prefix',
  'locale',
  'routing',
  'url',
]

function flags(args: string[]) {
  const positional: string[] = []
  const named: Record<string, string | true> = {}
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === '-h') named.help = true
    else if (arg.startsWith('--')) {
      const [key, inline] = arg.slice(2).split(/=(.*)/s)
      const next = args[i + 1]
      if (inline !== undefined) named[key] = inline
      else if (
        VALUE_FLAGS.includes(key) &&
        next !== undefined &&
        !next.startsWith('--')
      ) {
        named[key] = next
        i++
      } else named[key] = true
    } else positional.push(arg)
  }
  return { positional, named }
}

const value = (named: Record<string, string | true>, key: string) =>
  typeof named[key] === 'string' ? named[key] : undefined

const displayPath = (path: string) =>
  path.startsWith('../') ? path.slice(3) : `src/${path}`

const prefixed = (mark: string, text: string) =>
  text
    .split('\n')
    .map((line) => mark + line)
    .join('\n')

function add(args: string[]): number {
  const { positional, named } = flags(args)
  if (named.help) {
    console.log(ADD_USAGE)
    return 0
  }
  const isPanel = positional.includes('panel')
  // `add panel "Harbor Clinic"`: the word after `panel` is the panel's name.
  const feature = positional.at(-1) === 'panel' ? undefined : positional.pop()
  const kinds = positional as ScaffoldKind[]
  if ((!isPanel && !feature) || !kinds.length) {
    console.error(ADD_USAGE)
    return 2
  }
  const { locale, routing } = named
  if (locale === true) {
    console.error(
      '--locale expects a BCP 47 tag such as fa-IR, en-US, de-DE or ar-EG',
    )
    return 2
  }
  if (routing !== undefined && routing !== 'file' && routing !== 'code') {
    console.error('--routing expects file or code')
    return 2
  }
  if (named['api-prefix'] === true) {
    console.error('--api-prefix expects a path, e.g. /api, /v1 or ""')
    return 2
  }
  const given = resolve(value(named, 'dir') ?? 'src')
  // A panel's source is always in src/ (its index.html is beside it): `--dir apps/admin` is the app.
  const srcDir =
    isPanel && basename(given) !== 'src' ? join(given, 'src') : given
  // `--dir .`: an app without src/.
  const appDir = srcDir === process.cwd() ? srcDir : dirname(srcDir)
  const problem = notAnApp(appDir)
  if (problem) {
    console.error(problem)
    return 1
  }
  // A feature takes what isn't given (language, routing, layout) from its panel.
  const result = scaffoldInApp(
    {
      feature,
      kinds,
      locale,
      routing,
      title: value(named, 'title'),
      itemTitle: value(named, 'item-title'),
      layout: value(named, 'layout'),
      client: value(named, 'client'),
      apiPrefix: value(named, 'api-prefix'),
    },
    srcDir,
  )
  const exists = (file: ScaffoldFile) => existsSync(join(srcDir, file.path))
  const existing = result.files.filter(
    (file) => !file.keepExisting && exists(file),
  )
  if (existing.length && !named.force && !named['dry-run']) {
    console.error(
      `These files exist (merge by hand, or pass --force to overwrite):\n${existing.map((f) => `  ${displayPath(f.path)}`).join('\n')}`,
    )
    return 1
  }
  console.log(
    named['dry-run'] ? `Would write to ${appDir}` : `Writing to ${appDir}`,
  )
  const appRoot = resolve(appDir)
  const safeTarget = (relPath: string) => {
    const target = resolve(srcDir, relPath)
    const rel = relative(appRoot, target)
    if (!rel || rel.startsWith('..') || isAbsolute(rel))
      throw new Error(`Refusing to write outside app directory: "${relPath}"`)
    return target
  }
  const kept: string[] = []
  for (const file of result.files) {
    const shown = displayPath(file.path)
    if (named['dry-run']) {
      console.log(`--- ${shown}\n${file.code}`)
      continue
    }
    if (file.keepExisting && exists(file)) {
      kept.push(file.path)
      console.log(`kept your ${shown}`)
      continue
    }
    const target = safeTarget(file.path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, file.code)
    console.log(`wrote ${shown}`)
  }
  for (const edit of result.edits) {
    const shown = displayPath(edit.path)
    if (named['dry-run']) {
      console.log(`--- ${shown} (edit)`)
      for (const { from, to } of edit.changes)
        console.log(`${prefixed('- ', from)}\n${prefixed('+ ', to)}`)
      continue
    }
    writeFileSync(safeTarget(edit.path), edit.code)
    console.log(`changed ${shown}: ${edit.summary}`)
  }
  if (isPanel && !named['dry-run']) writeMockWorker(dirname(srcDir))
  const notes = isPanel
    ? panelNotesLeft(
        result,
        srcDir,
        named['dry-run']
          ? result.files
              .filter((file) => file.keepExisting && exists(file))
              .map((file) => file.path)
          : kept,
        routing,
      )
    : result.notes
  console.log(`\nNext:\n${notes.map((note) => `  - ${note}`).join('\n')}`)
  return 0
}

/** Copies MSW's worker to `public/` when the app has msw installed: what `msw init public` does. */
function writeMockWorker(appDir: string) {
  const target = join(appDir, 'public/mockServiceWorker.js')
  if (existsSync(target)) return
  try {
    const worker = createRequire(join(appDir, 'package.json')).resolve(
      'msw/mockServiceWorker.js',
    )
    mkdirSync(dirname(target), { recursive: true })
    copyFileSync(worker, target)
    console.log('wrote public/mockServiceWorker.js')
  } catch {
    // msw isn't installed yet: the notes and `ravand check` say what to run.
  }
}

function runCheck(args: string[]): number {
  const { positional, named } = flags(args)
  if (named.help) {
    console.log(CHECK_USAGE)
    return 0
  }
  const { srcDir, files } = resolveCheckTargets(positional)
  const result = check(srcDir, files)
  console.log(
    named.json ? JSON.stringify(result, null, 2) : formatCheck(result),
  )
  return result.problems.length ? 1 : 0
}

async function runSmoke(args: string[]): Promise<number> {
  const { positional, named } = flags(args)
  if (named.help) {
    console.log(SMOKE_USAGE)
    return 0
  }
  if (named.url === true) {
    console.error('--url expects a URL, e.g. http://localhost:5190')
    return 2
  }
  const result = await smoke({
    appDir: positional[0],
    url: value(named, 'url'),
    noSave: Boolean(named['no-save']),
  })
  console.log(
    named.json ? JSON.stringify(result, null, 2) : formatSmoke(result),
  )
  return result.facts.length ? 1 : 0
}

async function main(argv: string[]): Promise<number> {
  const [command, ...rest] = argv
  if (command === 'add') return add(rest)
  if (command === 'check') return runCheck(rest)
  if (command === 'smoke') return runSmoke(rest)
  if (command === '--help' || command === '-h' || command === 'help') {
    console.log(USAGE)
    return 0
  }
  console.error(USAGE)
  return 2
}

// Set the exit code instead of calling process.exit(): exiting at once would cut off stdout
// when it is a pipe (e.g. `ravand check --json | jq` past 64 KiB).
main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code
  })
  .catch((error) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 2
  })
