// Proves the scaffold compiles: copy the demo panel to a temp folder, scaffold features with every
// combination of kinds, regenerate the route tree, then run tsc and `ravand check` on the result.
//   node scripts/scaffold-typecheck.mjs   (after `pnpm build`)
import { execFile, execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

import { check, formatCheck, scaffold } from '../dist/core/index.js'

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const demo = join(repo, 'apps/demo')
const tmp = mkdtempSync(join(tmpdir(), 'ravand-scaffold-'))
const keep = process.argv.includes('--keep')

const FEATURES = [
  {
    feature: 'Invoices',
    kinds: ['list', 'form', 'dialog', 'tabs'],
    title: 'فاکتورها',
    itemTitle: 'فاکتور',
  },
  { feature: 'Drivers', kinds: ['list'] },
  { feature: 'Coupons', kinds: ['form'] },
  { feature: 'Warehouses', kinds: ['tabs'] },
  { feature: 'Branches', kinds: ['list', 'dialog'] },
  // Singular names: pages are still <Feature><Role>Page.
  { feature: 'Supplier', kinds: ['list', 'form', 'dialog', 'tabs'] },
  { feature: 'Status', kinds: ['list', 'form', 'tabs'], apiPrefix: '' },
]

try {
  cpSync(join(demo, 'src'), join(tmp, 'src'), { recursive: true })
  cpSync(join(demo, 'public'), join(tmp, 'public'), { recursive: true })
  symlinkSync(join(demo, 'node_modules'), join(tmp, 'node_modules'))
  const tsconfig = JSON.parse(readFileSync(join(demo, 'tsconfig.json'), 'utf8'))
  tsconfig.include = ['src']
  tsconfig.compilerOptions.paths = {
    '@/*': ['./src/*', join(repo, 'packages/ui/src/*')],
  }
  writeFileSync(join(tmp, 'tsconfig.json'), JSON.stringify(tsconfig, null, 2))

  const permissions = []
  for (const options of FEATURES) {
    const result = scaffold(options)
    for (const file of result.files) {
      const target = join(tmp, 'src', file.path)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, file.code)
    }
    const path = options.feature.toLowerCase()
    permissions.push(`'${path}.read'`, `'${path}.write'`)
    console.log(
      `scaffolded ${options.feature} (${options.kinds.join(', ')}): ${result.files.length} files`,
    )
  }
  // The note every scaffold prints: register the new permissions.
  const auth = join(tmp, 'src/modules/Panel/auth.ts')
  writeFileSync(
    auth,
    readFileSync(auth, 'utf8').replace(
      "| 'reports.read'",
      `| 'reports.read'\n  | ${permissions.join('\n  | ')}`,
    ),
  )
  // The demo's roles page names every permission; its type asks for the new ones too.
  const labels = join(tmp, 'src/modules/Settings/messages.ts')
  writeFileSync(
    labels,
    readFileSync(labels, 'utf8').replaceAll(
      '} satisfies Record<Permission, string>',
      `${permissions.map((name) => `${name}: ${name},`).join('\n')}\n} satisfies Record<Permission, string>`,
    ),
  )

  // The route tree, as the Vite plugin would write it.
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
      routesDirectory: join(tmp, 'src/routes'),
      generatedRouteTree: join(tmp, 'src/routeTree.gen.ts'),
    },
    tmp,
  )
  await new Generator({ config, root: tmp, writeRouteFiles: false }).run()

  execFileSync(join(repo, 'node_modules/.bin/tsc'), ['--noEmit', '-p', tmp], {
    stdio: 'inherit',
  })
  console.log('tsc: OK')

  const result = check(join(tmp, 'src'))
  console.log(formatCheck(result))
  if (result.problems.length) process.exitCode = 1

  // A fresh panel and its features as people make them: only the CLI's commands, no edit by hand.
  // Then the build (which writes the route tree), tsc and `ravand check`.
  const run = promisify(execFile)
  const bin = (name) => join(demo, 'node_modules/.bin', name)
  const cli = join(repo, 'packages/ravand-mcp/dist/cli.js')
  const provePanel = async ([locale, routing, ...flags]) => {
    const name = `panel (${[locale, routing + ' routes', ...flags].join(', ')})`
    const cwd = mkdtempSync(join(tmpdir(), `ravand-panel-${locale}-`))
    const ravand = async (...args) =>
      (await run(process.execPath, [cli, ...args], { cwd })).stdout
    try {
      symlinkSync(join(demo, 'node_modules'), join(cwd, 'node_modules'))
      cpSync(join(demo, 'package.json'), join(cwd, 'package.json'))
      // Only a new panel is told its language, routing and layout.
      const output = [
        await ravand(
          ...['add', 'panel', '--locale', locale, '--routing', routing],
          ...flags,
        ),
        await ravand('add', 'list', 'form', 'dialog', 'tabs', 'Invoices'),
        await ravand('add', 'list', 'Drivers'),
        await ravand('add', 'tabs', 'OrderItems'),
      ].join('\n')
      const wrong = []
      if (/REQUIRED|msw init|trailingSlash/.test(output))
        wrong.push(`a step is left to do by hand:\n${output}`)
      await run(bin('vite'), ['build', '--mode', 'mock'], { cwd })
      await run(bin('tsc'), ['--noEmit', '-p', cwd], { cwd })
      const { problems, suggestions } = check(join(cwd, 'src'))
      // Another language's texts are still to be translated, and the check says so.
      if (suggestions.length) wrong.push('the scaffold writes an older way')
      const expected = /^(?:fa|en)\b/.test(locale) ? [] : ['panel-strings']
      if (problems.map(({ rule }) => rule).join() !== expected.join())
        wrong.push(
          formatCheck({
            root: cwd,
            files: 0,
            problems,
            suggestions: [],
            escapes: [],
          }),
        )
      console.log(
        `${name} + 3 features: ${wrong.length ? 'FAILED' : `build and tsc OK, ${problems.length} check problems (${expected.length} expected)`}`,
      )
      if (wrong.length) throw new Error(wrong.join('\n'))
    } catch (error) {
      console.error(
        `${name}: ${error.stdout ?? ''}${error.stderr ?? ''}${error.message}`,
      )
      process.exitCode = 1
    } finally {
      if (keep) console.log(`kept ${cwd}`)
      else rmSync(cwd, { recursive: true, force: true })
    }
  }
  const panels = [
    ['fa', 'file'],
    ['fa', 'code'],
    ['en', 'file', '--layout', '(admin)'],
    ['en', 'code', '--layout', '(admin)'],
    ['de-DE', 'file'],
    ['ar-EG', 'code'],
  ]
  // Three at a time.
  for (let at = 0; at < panels.length; at += 3)
    await Promise.all(panels.slice(at, at + 3).map(provePanel))
} finally {
  if (keep) console.log(`kept ${tmp}`)
  else rmSync(tmp, { recursive: true, force: true })
}
