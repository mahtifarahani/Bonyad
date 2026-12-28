import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeAll, describe, expect, it } from 'vitest'

import { scaffold } from './core/scaffold.js'
import { knowledge } from './knowledge.js'
import { createServer } from './server.js'

const demo = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../apps/demo',
)
const client = new Client({ name: 'test', version: '0.0.0' })

beforeAll(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  await createServer().connect(serverSide)
  await client.connect(clientSide)
})

const call = async (name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args })
  return {
    text: (result.content as { text: string }[])[0].text,
    isError: Boolean(result.isError),
    structuredContent: result.structuredContent,
  }
}

/** A recipe, through every call its answers name. */
async function wholeRecipe(slug: string) {
  let args: Record<string, unknown> | undefined = { slug }
  let text = ''
  while (args) {
    const got = await call('ravand_get_recipe', args)
    // One file is never cut.
    expect(Buffer.byteLength(got.text)).toBeLessThan(13_000)
    text += got.text
    const next = /Call ravand_get_recipe\((\{.*\})\)/.exec(got.text)?.[1]
    args = next ? (JSON.parse(next) as Record<string, unknown>) : undefined
  }
  return { text }
}

describe('@bonyad/ravand-mcp', () => {
  it('lists its read-only tools and instructions', async () => {
    const { tools } = await client.listTools()
    expect(tools.map((t) => t.name).sort()).toEqual([
      'ravand_check',
      'ravand_find',
      'ravand_get_api',
      'ravand_get_page_ideas',
      'ravand_get_recipe',
      'ravand_list_recipes',
      'ravand_scaffold',
    ])
    expect(
      tools
        .filter((tool) => tool.outputSchema)
        .map((tool) => tool.name)
        .sort(),
    ).toEqual(['ravand_check', 'ravand_find', 'ravand_list_recipes'])
    const recipeTool = tools.find((tool) => tool.name === 'ravand_get_recipe')
    expect(recipeTool?.inputSchema.properties).toMatchObject({
      slug: {
        type: 'string',
        description: expect.stringContaining('offset-list'),
      },
      id: { type: 'string' },
    })
    expect(tools.every((t) => t.annotations?.readOnlyHint)).toBe(true)
    expect(client.getInstructions()).toContain('ravand_get_recipe')
  })

  it('serves recipes with their demo files', async () => {
    const index = await call('ravand_list_recipes')
    expect(index.text).toContain('offset-list')
    expect(index.text).toContain('Orders/schemas.ts')
    expect(index.text).not.toContain('Rules:')
    expect(index.structuredContent).toMatchObject({
      recipes: expect.arrayContaining([
        expect.objectContaining({
          slug: 'offset-list',
          files: expect.arrayContaining(['src/modules/Orders/schemas.ts']),
        }),
      ]),
    })
    expect(index.structuredContent).not.toHaveProperty('rules')
    expect(
      (await call('ravand_list_recipes', { includeRules: true }))
        .structuredContent,
    ).toMatchObject({ rules: expect.any(Array) })
    const recipe = await call('ravand_get_recipe', { slug: 'offset-list' })
    expect(recipe.text).toContain('src/modules/Orders/schemas.ts')
    expect(recipe.text).toContain('tableSearch(')
    expect(recipe.text).toContain('## Other files used')
    expect(recipe.text).toContain(
      '`@/modules/API/client` is in the `setup` recipe',
    )
    expect(recipe.text).toContain('One-language panel')
    expect(recipe.text).not.toContain('## Rules')
    const setup = await wholeRecipe('setup')
    expect(setup.text).not.toContain('## vite.config.ts')
    expect(setup.text).toContain('ravand_scaffold')
    expect(setup.text).toContain('## src/styles/index.css\n\n```css')
    expect(setup.text).toContain(
      '## src/modules/Panel/components/PanelShell/PanelShell.tsx',
    )
    expect(setup.text).toContain('## src/modules/API/client.ts')
    expect(setup.text).toContain(
      '`@/mocks/browser` is in the `mock-api` recipe',
    )
    expect(setup.text).toContain('`@/routeTree.gen` is generated')
    const denied = await call('ravand_get_recipe', { slug: 'denied' })
    expect(denied.text).toContain('`@/modules/Reports/Page`: your own page')
    const mockApi = await wholeRecipe('mock-api')
    expect(mockApi.text).toContain('pnpm exec msw init public --save')
    expect(mockApi.text).toContain('## src/mocks/browser.ts')
    expect(mockApi.text).toContain('## src/mocks/handlers/index.ts')
    expect(mockApi.text).toContain('## src/mocks/handlers/orders.ts')
    expect(mockApi.text).toContain('## src/mocks/handlers/logs.ts')
    expect(mockApi.text).toContain('## src/mocks/db.ts')
    const filtered = await call('ravand_get_recipe', {
      slug: 'offset-list',
      files: ['schemas.ts', 'Orders/api'],
    })
    expect(filtered.text).toContain('## src/modules/Orders/schemas.ts')
    expect(filtered.text).toContain('## src/modules/Orders/api.ts')
    expect(filtered.text).not.toContain('## src/modules/Orders/Page.tsx')
    const byId = await call('ravand_get_recipe', { id: 'setup' })
    expect(byId.isError).toBe(false)
    expect(byId.text).toContain('# Recipe: Panel setup')

    const missing = await call('ravand_get_recipe', {})
    expect(missing.isError).toBe(true)
    expect(missing.text).toContain('offset-list')
    expect(missing.text).toContain('setup')

    const unknown = await call('ravand_get_recipe', { slug: 'nope' })
    expect(unknown.isError).toBe(true)
    expect(unknown.text).toContain('Unknown recipe "nope"')
    expect(unknown.text).toContain('offset-list')
  })

  it('serves page ideas: where to start, then one kind of page', async () => {
    const start = await call('ravand_get_page_ideas')
    expect(start.text).toContain('Signs a page was copied')
    expect(start.text).toContain('- `work-queue`: Work queue.')
    const dashboard = await call('ravand_get_page_ideas', { page: 'dashboard' })
    expect(dashboard.text).toContain('not templates')
    expect(dashboard.text).toContain('Work first')
    expect(dashboard.text).not.toContain('Matrix of permissions')
    const unknown = await call('ravand_get_page_ideas', { page: 'zzz' })
    expect(unknown.isError).toBe(true)
    expect(unknown.text).toContain('dashboard')
  })

  it('answers API questions by export or module', async () => {
    const api = await call('ravand_get_api', { name: 'useTableSearch' })
    expect(api.text).toContain("from '@bonyad/ravand/table'")
    expect(api.text).toContain('export function useTableSearch')
    expect((await call('ravand_get_api', { name: 'dialog' })).text).toContain(
      '# @bonyad/ravand/dialog',
    )
    expect((await call('ravand_get_api', { name: 'zzz' })).isError).toBe(true)
    for (const name of ['cell.DateCell', 'cell.StatusCell', 'table.DataTable'])
      expect((await call('ravand_get_api', { name })).text).toContain(
        `### ${name.split('.')[1]} — import`,
      )
  })

  it('returns ranked bilingual matches with follow-up tools', async () => {
    const result = await call('ravand_find', { query: 'دسترسی‌ها', limit: 2 })
    expect(result.isError).toBe(false)
    expect(result.text).toContain('ravand_get_')
    expect(result.structuredContent).toMatchObject({
      matches: expect.arrayContaining([
        expect.objectContaining({
          reasons: expect.any(Array),
          nextTool: expect.any(String),
          nextArgs: expect.any(Object),
        }),
      ]),
    })
    expect(result.structuredContent).toHaveProperty('matches.length', 2)

    const noMatch = await call('ravand_find', { query: 'zebra' })
    expect(noMatch.isError).toBe(false)
    expect(noMatch.structuredContent).toEqual({ matches: [] })
    expect(noMatch.text).toContain('ui_find_component({"needs":["zebra"]})')
    expect(noMatch.text).toContain('bonyad-ui')

    const missing = await call('ravand_find', { query: 'expandable rows' })
    expect(missing.text).toMatch(/^\*\*Not built in: expandable rows\.\*\*/)
    expect(missing.text).toContain('rowExpandingFeature')
    expect(missing.text).toContain('To build it from:')

    const weakMatch = await call('ravand_find', { query: 'guardd' })
    expect(weakMatch.isError).toBe(false)
    expect(weakMatch.text).toContain('Not sure about "guardd"')
    expect(weakMatch.text).toContain('ui_find_component({"needs":["guardd"]})')
  })

  it('batches details, fields and route metadata alongside compact indices', async () => {
    const compact = await call('ravand_get_api', { name: 'table' })
    expect(compact.text).toContain('useTableSearch')
    // The props' names, so nobody has to guess `trueLabel` for `yes`.
    expect(compact.text).toContain('- `cell.BooleanCell` { yes, no }')
    expect(compact.text).toContain(
      '- `useTableSearch(route, schema, options?)`',
    )
    expect((await call('ravand_get_api', { name: 'dialog' })).text).toMatch(
      /- `ConfirmButton` \{ .*confirmLabel.*…Button props \}/,
    )
    expect(compact.text).not.toContain('export function')
    expect(
      (await call('ravand_get_api', { name: 'dialog', includeTypes: true }))
        .text,
    ).toContain('export function showConfirm')
    const batch = await call('ravand_get_api', {
      names: [
        'Form',
        'fields',
        'field.Input',
        'StaticDataRouteOption',
        'useTableSerch',
      ],
    })
    expect(batch.isError).toBe(false)
    expect(batch.text).toContain("import { Form } from '@bonyad/ravand/form'")
    expect(batch.text).toContain('field.Input')
    expect(batch.text).toContain('InputProps')
    expect(batch.text).toContain('permission')
    expect(batch.text).toContain('Did you mean: useTableSearch')
    expect((await call('ravand_get_api', { name: 'data' })).text).toMatch(
      /Showing 12 of \d+ matches/,
    )

    const overBatch = await call('ravand_get_api', {
      names: [
        'Form',
        'FormActions',
        'useAppForm',
        'useTableSearch',
        'useAppTable',
        'tableSearch',
        'PageLayout',
        'TabLayout',
        'MainLayout',
        'guard',
        'useCan',
        'showModal',
      ],
    })
    expect(overBatch.isError).toBe(false)
    expect(overBatch.text).toContain('## Form')
    expect(overBatch.text).not.toContain('## useCan')
    expect(overBatch.text).toMatch(
      /ravand_get_api\(\{"names":\[.*"useCan","showModal"\]\}\)/,
    )

    const tabLayout = await call('ravand_get_api', { name: 'TabLayout' })
    expect(tabLayout.isError).toBe(false)
    expect(tabLayout.text).toContain('component: TabLayout')
    expect(tabLayout.text).toContain('OrderDetailPage')

    const companion = await call('ravand_get_api', {
      names: ['queryOptions', 'mutationOptions', 'useLocale'],
    })
    expect(companion.isError).toBe(false)
    expect(companion.text).toContain('@tanstack/react-query')
    expect(companion.text).toContain('RavandMutationMeta')
    expect(companion.text).toContain('@bonyad/ui/locale')

    // In a multi-name batch, a non-exact query like "errors" should prefer name matches
    // instead of dumping 12 unrelated exports whose descriptions mention "error".
    const errorsBatch = await call('ravand_get_api', {
      names: ['Form', 'errors'],
    })
    expect(errorsBatch.isError).toBe(false)
    expect(errorsBatch.text).toContain('ErrorsAdapter')
    expect(errorsBatch.text).not.toContain('Showing 12 of')
  })

  it('keeps a long answer whole: what does not fit is named with its call', async () => {
    const everything = await call('ravand_get_api', {
      names: ['fields', 'staticData', 'table', 'app', 'form', 'layouts'],
    })
    expect(Buffer.byteLength(everything.text)).toBeLessThan(13_000)
    expect(everything.text).toContain('`cell.BooleanCell` { yes, no }')

    const full = await call('ravand_get_api', {
      name: 'table',
      includeTypes: true,
    })
    expect(Buffer.byteLength(full.text)).toBeLessThan(13_500)
    const left = JSON.parse(
      /Call ravand_get_api\((\{.*?\})\)/.exec(full.text)![1]!,
    ) as { names: string[] }
    expect(left.names).toHaveLength(10)
    const next = await call('ravand_get_api', left)
    expect(next.isError).toBe(false)
    expect(next.text).toContain(`## ${left.names[0]}`)
  })

  it('says what a context gives, what a callback gets, and which parameters a tool has', async () => {
    const { text } = await call('ravand_get_api', { name: 'table' })
    expect(text).toContain(
      '`header.DataTableColumnHeader` { title } (the column comes from the header)',
    )
    expect(text).toContain(
      '`table.DataTableSelectionBar` { children: (rows: TData[], clear: () => void) => ReactNode }',
    )
    expect(text).toContain('actionsColumn(render: (row: TData) => ReactNode')
    const field = await call('ravand_get_api', {
      name: 'field.SegmentedControl',
    })
    expect(field.text).toContain('it takes `<SegmentedControlItem>` children')

    const check = await call('ravand_check', { folder: '/app' })
    expect(check.isError).toBe(true)
    expect(check.text).toContain(
      'ravand_check has no parameter "folder". Its parameters: appDir, dir, files',
    )
    const byDir = await call('ravand_check', { dir: demo })
    expect(byDir.isError).toBe(false)
    expect(byDir.text).toMatch(/0 problems/)
    const ideas = await call('ravand_get_page_ideas', { name: 'report' })
    expect(ideas.text).toContain('Its parameters: page')
  })

  it('scaffolds by returning the CLI command, file list and next steps, and file contents only on request', async () => {
    const args = {
      feature: 'Customers',
      kinds: ['list', 'form', 'dialog', 'tabs'],
      title: 'مشتری‌ها',
      apiPrefix: '',
    }
    const feature = await call('ravand_scaffold', args)
    expect(feature.text).not.toContain('Left out')
    expect(feature.text).not.toContain('--- src/modules/Customers/')
    expect(feature.text).toMatch(
      /^Run it in the app's own folder .* pass appDir next time/,
    )
    expect(feature.text).toContain(
      '\nnpx -y -p @bonyad/ravand-mcp ravand add list form dialog tabs Customers --title "مشتری‌ها" --api-prefix ""\n',
    )
    expect(feature.text).toContain('Files (')
    expect(feature.text).toContain('- src/modules/Customers/Page.tsx')
    expect(feature.text).toContain('Next:')
    expect(feature.text).toContain('No shell? Request contents by file name:')
    for (const locale of ['fa-IR', 'en-US', 'ar-EG']) {
      const panel = await call('ravand_scaffold', {
        kinds: ['panel'],
        title: "Mahdi's shop",
        locale,
      })
      expect(panel.text).not.toContain('Left out')
      expect(panel.text).not.toContain('--- vite.config.ts')
      expect(panel.text).toContain(
        `ravand add panel "Mahdi's shop" --locale ${locale}\n`,
      )
    }

    const dir = mkdtempSync(join(tmpdir(), 'ravand-server-'))
    try {
      mkdirSync(join(dir, 'node_modules/@bonyad/ravand-mcp'), {
        recursive: true,
      })
      mkdirSync(join(dir, 'src'))
      writeFileSync(join(dir, 'package-lock.json'), '{}')
      writeFileSync(join(dir, 'src/main.tsx'), '')
      const panel = await call('ravand_scaffold', {
        kinds: ['panel'],
        appDir: dir,
      })
      expect(panel.text).toContain(`cd ${dir} && npx ravand add panel\n`)
      expect(panel.text).toMatch(/^Run this: /)
      writeFileSync(join(dir, 'package.json'), '{ "workspaces": ["apps/*"] }')
      const root = await call('ravand_scaffold', {
        kinds: ['panel'],
        appDir: dir,
      })
      expect(root.isError).toBe(true)
      expect(root.text).toContain(`${dir} is the root of a workspace`)
      expect(panel.text).toContain(
        'It stops while src/main.tsx exists: add --force to overwrite.',
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }

    const part = await call('ravand_scaffold', { ...args, files: ['types.ts'] })
    expect(part.text).toMatch(/^--- src\/modules\/Customers\/types\.ts/)
    const none = await call('ravand_scaffold', { ...args, files: ['nope.ts'] })
    expect(none.text).toContain('This scaffold has: src/modules/Customers/')
  })

  it('puts the props before the prose, and answers for every name it shows', async () => {
    const { text } = await call('ravand_get_api', { name: 'ConfirmButton' })
    expect(text.indexOf('confirmLabel?: string')).toBeGreaterThan(0)
    expect(text.indexOf('confirmLabel?: string')).toBeLessThan(
      text.indexOf('A button that asks first'),
    )
    for (const [name, part] of [
      ['DateRangeOptions', 'maxDays?: number'],
      ['UiStrings', "ui_get_component({ name: 'UiStrings' })"],
      ['CardHeader', 'ui_get_component({ name: "card" })'],
      ['Select', '### field.Select'],
    ]) {
      const answer = await call('ravand_get_api', { name })
      expect(answer.isError).toBe(false)
      expect(answer.text).toContain(part)
    }
  })

  it('prefers enhanced docs and includes recipe backlinks', async () => {
    const k = knowledge()
    const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
    const enhanced = new Client({ name: 'enhanced-test', version: '0.0.0' })
    const server = createServer({
      ...k,
      docs: {
        ...k.docs,
        'fields.md': '# Generated field index',
        'staticData.md': '# Generated route metadata',
      },
      modules: k.modules.map((module) => ({
        ...module,
        exports: module.exports.map((entry) =>
          entry.name === 'useTableSearch'
            ? { ...entry, usedInRecipes: ['offset-list'] }
            : entry,
        ),
      })),
    })
    try {
      await server.connect(serverSide)
      await enhanced.connect(clientSide)
      const result = await enhanced.callTool({
        name: 'ravand_get_api',
        arguments: { names: ['fields', 'staticData', 'useTableSearch'] },
      })
      expect(result.isError).toBeFalsy()
      expect(result.content).toEqual([
        {
          type: 'text',
          text: expect.stringContaining('# Generated field index'),
        },
      ])
      expect(result.content).toMatchObject([
        { text: expect.stringContaining('# Generated route metadata') },
      ])
      expect(result.content).toMatchObject([
        {
          text: expect.stringContaining(
            'ravand_get_recipe {"slug":"offset-list"}',
          ),
        },
      ])
      expect((result.content as { text: string }[])[0].text).not.toContain(
        'recipes/offset-list.md',
      )
    } finally {
      await enhanced.close()
      await server.close()
    }
  })

  it('scaffolds and checks', async () => {
    const files = await call('ravand_scaffold', {
      feature: 'Customers',
      kinds: ['list'],
      files: ['Page.tsx', 'types.ts'],
    })
    expect(files.text).toContain('--- src/modules/Customers/Page.tsx')
    expect(files.text).toContain(
      '--- src/modules/Customers/types.ts\n' +
        String.fromCharCode(96).repeat(3) +
        'ts\n',
    )
    const code = await call('ravand_scaffold', {
      feature: 'Customers',
      kinds: ['list'],
      locale: 'en',
      routing: 'code',
      files: ['routes.tsx', 'schemas.ts'],
    })
    expect(code.text).toContain('routes.tsx')
    expect(code.text).toContain("label: 'Search'")
    const prefixed = await call('ravand_scaffold', {
      feature: 'Customer',
      kinds: ['list', 'form'],
      apiPrefix: '/v1',
      files: ['api.ts', 'Create/Page.tsx'],
    })
    expect(prefixed.text).toContain("request<CustomerItem>('/v1/customer', {")
    expect(prefixed.text).toContain('export function CustomerCreatePage()')
    const panel = await call('ravand_scaffold', {
      kinds: ['panel'],
      locale: 'en',
    })
    expect(panel.isError).toBe(false)
    expect(panel.text).toContain('- vite.config.ts')
    expect(panel.text).toContain('- src/styles/index.css')
    expect(panel.text).toContain('pnpm exec msw init public --save')
    const panelFiles = await call('ravand_scaffold', {
      kinds: ['panel'],
      locale: 'en',
      files: ['vite.config.ts', 'index.css', '__root.tsx'],
    })
    expect(panelFiles.text).toContain('--- vite.config.ts\n')
    expect(panelFiles.text).toContain('--- src/styles/index.css\n```css\n')
    expect(panelFiles.text).toContain(
      '<RavandProvider locale="en-US" errors={errors}>',
    )

    const arPanel = await call('ravand_scaffold', {
      kinds: ['panel'],
      locale: 'ar-EG',
      files: ['index.html', '__root.tsx'],
    })
    expect(arPanel.isError).toBe(false)
    expect(arPanel.text).toContain('<html lang="ar-EG" dir="rtl">')
    expect(arPanel.text).toContain(
      '<RavandProvider locale="ar-EG" strings={strings} uiStrings={uiStrings} errors={errors}>',
    )
    expect(arPanel.text).toContain('uiStrings')

    const badLocale = await call('ravand_scaffold', {
      kinds: ['panel'],
      locale: '123',
    })
    expect(badLocale.isError).toBe(true)
    expect(badLocale.text).toContain('Invalid locale')
    const inferredEn = await call('ravand_scaffold', {
      feature: 'Vehicles',
      kinds: ['list'],
      title: 'Vehicles',
    })
    expect(inferredEn.isError).toBe(false)
    expect(inferredEn.text).not.toMatch(/\p{Script=Arabic}/u)
    expect(inferredEn.text).toContain("'vehicles.read'")

    // In an app, the summary lists the panel edits and `files` returns their exact diffs.
    const app = mkdtempSync(join(tmpdir(), 'ravand-server-'))
    try {
      for (const file of scaffold({ kinds: ['panel'], routing: 'code' })
        .files) {
        mkdirSync(dirname(join(app, 'src', file.path)), { recursive: true })
        writeFileSync(join(app, 'src', file.path), file.code)
      }
      const inApp = await call('ravand_scaffold', {
        feature: 'Orders',
        kinds: ['list'],
        appDir: app,
      })
      expect(inApp.text).toContain('Edits (')
      expect(inApp.text).toContain('- src/modules/Panel/auth.ts:')
      expect(inApp.text).toContain('- src/router.ts:')
      const inAppFiles = await call('ravand_scaffold', {
        feature: 'Orders',
        kinds: ['list'],
        appDir: app,
        files: ['routes.tsx', 'auth.ts', 'router.ts'],
      })
      expect(inAppFiles.text).toContain('--- src/modules/Orders/routes.tsx')
      expect(inAppFiles.text).toContain(
        "with\n```ts\nexport type Permission = 'dashboard.read' | 'orders.read'\n```",
      )
      expect(inAppFiles.text).toContain(
        'panelRoute.addChildren([dashboardRoute, ordersRoutes])',
      )
    } finally {
      rmSync(app, { recursive: true, force: true })
    }

    const result = await call('ravand_check', { appDir: demo })
    expect(result.text).toMatch(/0 problems/)
    expect(result.structuredContent).toMatchObject({
      root: resolve(demo, 'src'),
      files: expect.any(Number),
      problems: [],
      escapes: expect.any(Array),
    })
  })
})
