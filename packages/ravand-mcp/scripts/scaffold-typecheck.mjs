// Proves the scaffold compiles: copy the demo panel to a temp folder, scaffold features with every
// combination of kinds, regenerate the route tree, then run tsc and `ravand check` on the result.
//   node scripts/scaffold-typecheck.mjs   (after `pnpm build`)
import { execFileSync } from 'node:child_process'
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

  // Also prove a fresh `panel` starter + a full feature compiles and passes `ravand check` across locales.
  for (const [locale, routing] of [
    ['fa', 'file'],
    ['en', 'file'],
    ['en', 'code'],
    ['de-DE', 'file'],
    ['ar-EG', 'file'],
  ]) {
    const panelDir = mkdtempSync(join(tmpdir(), `ravand-panel-${locale}-`))
    try {
      symlinkSync(join(demo, 'node_modules'), join(panelDir, 'node_modules'))
      const panel = scaffold({ kinds: ['panel'], locale, routing })
      const feature = scaffold({
        feature: 'Invoices',
        kinds: ['list', 'form', 'dialog', 'tabs'],
        locale,
        routing,
      })
      for (const file of [...panel.files, ...feature.files]) {
        const target = join(panelDir, 'src', file.path)
        mkdirSync(dirname(target), { recursive: true })
        writeFileSync(target, file.code)
      }
      const panelAuth = join(panelDir, 'src/modules/Panel/auth.ts')
      writeFileSync(
        panelAuth,
        readFileSync(panelAuth, 'utf8').replace(
          "export type Permission = 'dashboard.read'",
          "export type Permission = 'dashboard.read' | 'invoices.read' | 'invoices.write'",
        ),
      )

      // The notes' two steps: MSW's worker, and a code-routed feature in the route tree.
      mkdirSync(join(panelDir, 'public'))
      cpSync(
        join(demo, 'public/mockServiceWorker.js'),
        join(panelDir, 'public/mockServiceWorker.js'),
      )
      if (routing === 'code') {
        const router = join(panelDir, 'src/router.ts')
        writeFileSync(
          router,
          `import { invoicesRoutes } from '@/modules/Invoices/routes'\n${readFileSync(
            router,
            'utf8',
          ).replace('[dashboardRoute]', '[dashboardRoute, invoicesRoutes]')}`,
        )
      }

      const panelConfig = getConfig(
        {
          target: 'react',
          routeToken: '__layout',
          routesDirectory: join(panelDir, 'src/routes'),
          generatedRouteTree: join(panelDir, 'src/routeTree.gen.ts'),
        },
        panelDir,
      )
      if (routing === 'file')
        await new Generator({
          config: panelConfig,
          root: panelDir,
          writeRouteFiles: false,
        }).run()

      execFileSync(
        join(repo, 'node_modules/.bin/tsc'),
        ['--noEmit', '-p', panelDir],
        { stdio: 'inherit' },
      )
      const panelCheck = check(join(panelDir, 'src'))
      // Another language's texts are still to be translated, and the check says so.
      const translate = panelCheck.problems.filter(
        ({ rule }) => rule === 'panel-strings',
      ).length
      const expected = locale === 'fa' || locale === 'en' ? 0 : 1
      console.log(
        `panel (${locale}, ${routing} routes) + Invoices: tsc OK, ${panelCheck.problems.length} check problems (${expected} expected)`,
      )
      if (translate !== expected || panelCheck.problems.length !== expected) {
        console.error(formatCheck(panelCheck))
        process.exitCode = 1
      }
    } finally {
      if (keep) console.log(`kept ${panelDir}`)
      else rmSync(panelDir, { recursive: true, force: true })
    }
  }
} finally {
  if (keep) console.log(`kept ${tmp}`)
  else rmSync(tmp, { recursive: true, force: true })
}
