// The eval harness: prepare a task's workspace, grade it.
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  readFileSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { check } from '@bonyad/ravand-mcp/core'
import { doctor } from '@bonyad/ui-mcp/doctor'

export const here = dirname(fileURLToPath(import.meta.url))
export const repo = resolve(here, '../..')
const demo = join(repo, 'apps/demo')

export const loadTasks = () =>
  JSON.parse(readFileSync(join(here, 'tasks.json'), 'utf8')).tasks

export const conditions = ['none', 'docs', 'mcp', 'both']

function installPackages(dir, condition) {
  const docs = condition === 'docs' || condition === 'both'
  const modules = join(dir, 'node_modules')
  const linkDependencies = (source, groups) => {
    const manifest = JSON.parse(
      readFileSync(join(source, 'package.json'), 'utf8'),
    )
    for (const group of groups) {
      for (const name of Object.keys(manifest[group] ?? {})) {
        const dest = join(modules, name)
        if (name.startsWith('@bonyad/') || existsSync(dest)) continue
        mkdirSync(dirname(dest), { recursive: true })
        symlinkSync(realpathSync(join(source, 'node_modules', name)), dest)
      }
    }
  }
  linkDependencies(demo, ['dependencies', 'devDependencies'])
  for (const name of ['ui', 'ravand']) {
    const source = join(repo, 'packages', name)
    const dest = join(modules, '@bonyad', name)
    linkDependencies(source, ['dependencies', 'peerDependencies'])
    for (const entry of [
      'package.json',
      'dist',
      ...(docs ? ['AGENTS.md', 'skills'] : []),
    ]) {
      cpSync(join(source, entry), join(dest, entry), {
        recursive: true,
        filter: (path) =>
          !path.endsWith('.map') &&
          (docs ||
            !/^dist\/(docs|knowledge\.json|llms.*\.txt)$/.test(
              relative(source, path),
            )),
      })
    }
  }
  if (condition === 'mcp' || condition === 'both') {
    const mcpServers = Object.fromEntries(
      ['ui', 'ravand'].map((name) => [
        'bonyad-' + name,
        {
          command: 'node',
          args: [join(repo, 'packages', name + '-mcp', 'dist/index.js')],
        },
      ]),
    )
    writeFileSync(join(dir, '.mcp.json'), JSON.stringify({ mcpServers }))
  }
}

/** Only unconditioned self-checks need the source-linked demo. */
export function prepare(
  task,
  { reference = false, condition, hermetic = condition !== undefined } = {},
) {
  if (condition !== undefined && !conditions.includes(condition))
    throw new Error('Unknown condition: ' + condition)
  const isolated = hermetic || condition !== undefined
  const dir = mkdtempSync(join(tmpdir(), `bonyad-eval-${task.id}-`))
  cpSync(join(demo, 'src'), join(dir, 'src'), {
    recursive: true,
    filter: (path) => !path.endsWith('routeTree.gen.ts'),
  })
  for (const file of ['index.html', 'package.json'])
    cpSync(join(demo, file), join(dir, file))
  if (isolated) installPackages(dir, condition ?? 'none')
  else symlinkSync(join(demo, 'node_modules'), join(dir, 'node_modules'))
  const tsconfig = JSON.parse(readFileSync(join(demo, 'tsconfig.json'), 'utf8'))
  tsconfig.include = ['src']
  if (isolated) delete tsconfig.compilerOptions.customConditions
  tsconfig.compilerOptions.paths = {
    '@/*': isolated
      ? ['./src/*']
      : ['./src/*', join(repo, 'packages/ui/src/*')],
  }
  writeFileSync(
    join(dir, 'tsconfig.json'),
    `${JSON.stringify(tsconfig, null, 2)}\n`,
  )
  if (task.id === 'customers-feature') {
    for (const path of ['src/modules/Customers', 'src/routes/(app)/customers'])
      rmSync(join(dir, path), { recursive: true, force: true })
  }
  if (!reference)
    for (const path of task.remove) rmSync(join(dir, path), { force: true })
  const overlay = join(here, 'reference', task.id)
  if (reference && existsSync(overlay))
    cpSync(overlay, dir, { recursive: true })
  writeFileSync(join(dir, 'PROMPT.md'), `${task.prompt}\n`)
  return dir
}

async function generateRouteTree(dir) {
  const require = createRequire(join(demo, 'package.json'))
  const pluginRequire = createRequire(
    require.resolve('@tanstack/router-plugin/package.json'),
  )
  const { Generator, getConfig } = await import(
    pathToFileURL(pluginRequire.resolve('@tanstack/router-generator')).href
  )
  const config = getConfig(
    {
      target: 'react',
      routeToken: '__layout',
      routesDirectory: join(dir, 'src/routes'),
      generatedRouteTree: join(dir, 'src/routeTree.gen.ts'),
    },
    dir,
  )
  await new Generator({ config, root: dir, writeRouteFiles: false }).run()
}

function files(dir, pattern) {
  // A tiny glob: `src/a/**/*.tsx` style.
  const [base, rest = ''] = pattern.split('/**/')
  const suffix = rest.replace(/^\*/, '')
  const out = []
  const walk = (current) => {
    if (!existsSync(current)) return
    for (const name of readdirSync(current)) {
      const full = join(current, name)
      if (statSync(full).isDirectory()) walk(full)
      else if (full.endsWith(suffix)) out.push(full)
    }
  }
  walk(join(dir, base))
  return out
}

function assertion(dir, a) {
  const targets = a.glob
    ? files(dir, a.glob)
    : [join(dir, a.file)].filter(existsSync)
  const label = a.glob ?? a.file
  if (!targets.length) return [`${label}: missing`]
  const text = targets.map((file) => readFileSync(file, 'utf8')).join('\n')
  const failures = []
  for (const pattern of a.contains ?? [])
    if (!new RegExp(pattern).test(text))
      failures.push(`${label}: lacks /${pattern}/`)
  for (const pattern of a.notContains ?? [])
    if (new RegExp(pattern).test(text))
      failures.push(`${label}: has /${pattern}/`)
  if (
    a.containsAny &&
    !a.containsAny.some((pattern) => new RegExp(pattern).test(text))
  )
    failures.push(`${label}: lacks any of ${a.containsAny.join(', ')}`)
  return failures
}

/** Grades a workspace: tsc, ravand check, ui doctor (errors only), and the task's assertions. */
export async function grade(task, dir) {
  const result = {
    id: task.id,
    tsc: true,
    tscErrors: [],
    ravand: [],
    ravandEscapes: 0,
    doctor: [],
    assertions: [],
  }
  try {
    await generateRouteTree(dir)
    execFileSync(join(repo, 'node_modules/.bin/tsc'), ['--noEmit', '-p', '.'], {
      cwd: dir,
      stdio: 'pipe',
    })
  } catch (error) {
    result.tsc = false
    result.tscErrors = error.stdout
      ? String(error.stdout)
          .split('\n')
          .filter((line) => /error TS/.test(line))
          .slice(0, 20)
      : [`route tree: ${String(error.message).split('\n')[0]}`]
  }
  const ravand = check(join(dir, 'src'))
  result.ravand = ravand.problems.map(
    (p) => `${p.file}:${p.line} ${p.rule} ${p.message}`,
  )
  result.ravandEscapes = ravand.escapes.length
  const findings = doctor(dir)
  result.doctorWarnings = findings.filter((f) => f.level === 'warn')
  const source = files(dir, 'src/**/*.tsx')
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n')
  result.asChildCount = source.match(/\basChild\b/g)?.length ?? 0
  result.physicalClassCount =
    source.match(
      /\b(?:(?:ml|mr|pl|pr|left|right)-|(?:text|float|clear|origin|rounded|border)-(?:left|right|l|r)\b)/g,
    )?.length ?? 0
  result.doctor = findings
    .filter((f) => f.level === 'error')
    .map(
      (f) =>
        `${f.file ? `${f.file}${f.line ? `:${f.line}` : ''} ` : ''}[${f.check}] ${f.message}`,
    )
  result.assertions = task.assertions.flatMap((a) => assertion(dir, a))
  result.pass =
    result.tsc &&
    !result.ravand.length &&
    !result.doctor.length &&
    !result.assertions.length
  return result
}

export const relativeToRepo = (path) => relative(repo, path)
export { mkdirSync }
