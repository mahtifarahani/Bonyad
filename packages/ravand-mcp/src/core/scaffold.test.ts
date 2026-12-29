import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'
import * as z from 'zod'

import { check } from './check.js'
import { featureNames, singular } from './names.js'
import { ZOD_LOCALES } from './scaffold-panel.js'
import { scaffold, type ScaffoldOptions } from './scaffold.js'

const dirs: string[] = []
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

/** Writes a scaffold into a fresh src/ and runs `ravand check` on it. */
function scaffoldAndCheck(options: ScaffoldOptions) {
  const src = join(mkdtempSync(join(tmpdir(), 'ravand-scaffold-')), 'src')
  dirs.push(dirname(src))
  const result = scaffold(options)
  for (const file of result.files) {
    mkdirSync(dirname(join(src, file.path)), { recursive: true })
    writeFileSync(join(src, file.path), file.code)
  }
  return { result, problems: check(src).problems }
}

const fileCode = (
  result: ReturnType<typeof scaffold>,
  suffix: string,
): string => result.files.find((file) => file.path.endsWith(suffix))!.code

describe('featureNames', () => {
  it('derives the item, camel and URL names', () => {
    expect(featureNames('Customers')).toEqual({
      Feature: 'Customers',
      Item: 'Customer',
      feature: 'customers',
      item: 'customer',
      path: 'customers',
    })
    expect(featureNames('Categories').Item).toBe('Category')
    expect(featureNames('OrderItems').path).toBe('order-items')
    expect(featureNames('Staff').Item).toBe('StaffItem')
    expect(featureNames('Customer').Item).toBe('CustomerItem')
    expect(() => featureNames('customers')).toThrow(/PascalCase/)
  })

  it('keeps singular words that end in s', () => {
    expect(singular('Status')).toBe('Status')
    expect(singular('Statuses')).toBe('Status')
    expect(singular('OrderStatuses')).toBe('OrderStatus')
    expect(singular('Campus')).toBe('Campus')
    expect(singular('Buses')).toBe('Bus')
    expect(singular('Menus')).toBe('Menu')
    expect(singular('Houses')).toBe('House')
    expect(singular('Addresses')).toBe('Address')
    expect(featureNames('Status').Item).toBe('StatusItem')
    expect(featureNames('Statuses').Item).toBe('Status')
  })
})

describe('scaffold', () => {
  it('writes the module and routes for each kind', () => {
    const paths = (kinds: Parameters<typeof scaffold>[0]['kinds']) =>
      scaffold({ feature: 'Customers', kinds }).files.map((f) => f.path)
    expect(paths(['list'])).toEqual([
      'modules/Customers/types.ts',
      'modules/Customers/constants.ts',
      'modules/Customers/api.ts',
      'routes/(app)/customers/__layout.tsx',
      'modules/Customers/schemas.ts',
      'modules/Customers/components/CustomersTable/columns.tsx',
      'modules/Customers/components/CustomersTable/index.ts',
      'modules/Customers/Page.tsx',
      'routes/(app)/customers/index.tsx',
    ])
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CreateCustomerDialog/CreateCustomerDialog.tsx',
    )
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CreateCustomerDialog/index.ts',
    )
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CustomerForm/CustomerForm.tsx',
    )
    expect(paths(['dialog'])).toContain(
      'modules/Customers/components/CustomerForm/index.ts',
    )
    expect(paths(['dialog'])).not.toContain(
      'modules/Customers/modules/Create/Page.tsx',
    )
    expect(paths(['tabs', 'form'])).toEqual(
      expect.arrayContaining([
        'modules/Customers/modules/Edit/Page.tsx',
        'routes/(app)/customers/$id/edit.tsx',
      ]),
    )
  })

  it('uses the titles and tells what is left to do', () => {
    const result = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form'],
      title: 'مشتری‌ها',
      itemTitle: 'مشتری',
    })
    const route = result.files.find((f) =>
      f.path.endsWith('customers/index.tsx'),
    )!
    expect(route.code).toContain("title: 'مشتری‌ها'")
    expect(route.code).toContain("createFileRoute('/(app)/customers/')")
    expect(result.notes[0]).toContain("| 'customers.read' | 'customers.write'")
  })

  it('starts English sentences with a capital, whatever the item is called', () => {
    const { files, notes } = scaffold({
      feature: 'SavedReplies',
      kinds: ['list', 'form', 'tabs'],
      mocks: true,
    })
    const code = files.map((file) => file.code).join('\n')
    expect(code).toContain("'Saved reply created.'")
    expect(code).toContain("title: 'Saved replies'")
    expect(code).toContain("title: 'Saved reply'")
    expect(code).toContain('New saved reply')
    expect(code).not.toMatch(/'saved reply/)
    expect(notes.join('\n')).toContain(
      'The first tab is the index route: routes/(app)/saved-replies/$id/index.tsx',
    )
  })

  it("shows only the API's own messages", () => {
    const errors = fileCode(scaffold({ kinds: ['panel'] }), 'Panel/errors.ts')
    expect(errors).toMatch(/error instanceof ApiError\s*\? error\.message/)
    expect(errors).not.toContain('instanceof Error')
  })

  it('gives the dashboard a chart to copy', () => {
    const { files } = scaffold({ kinds: ['panel'], locale: 'fa' })
    const paths = files.map(({ path }) => path)
    expect(paths).toContain(
      'modules/Dashboard/components/DailyChart/DailyChart.tsx',
    )
    expect(
      files.find(({ path }) => path === 'modules/Dashboard/Page.tsx')!.code,
    ).toContain('عددهای ساختگی')
  })

  it('writes English labels and messages by default', () => {
    const options = {
      feature: 'Customers',
      kinds: ['list', 'form', 'dialog', 'tabs'],
    } as const
    const byDefault = scaffold({ ...options, kinds: [...options.kinds] })
    const en = scaffold({
      ...options,
      kinds: [...options.kinds],
      locale: 'en',
      itemTitle: "Owner's record",
    })
    expect(byDefault).toEqual(
      scaffold({
        ...options,
        kinds: [...options.kinds],
        locale: 'en',
        routing: 'file',
      }),
    )
    const code = en.files.map((file) => file.code).join('\n')
    expect(code).not.toMatch(/\p{Script=Arabic}/u)
    expect(code).toContain('placeholder="Enter a name"')
    expect(code).toContain('placeholder="Select a status"')
    expect(code).toContain('<form.SubmitButton>Save</form.SubmitButton>')
    expect(code).toContain("Owner\\'s record updated.")
    expect(code).toContain("Create Owner's record")
  })

  it('infers locale from title/itemTitle when omitted and highlights required permissions', () => {
    const inferredEn = scaffold({
      feature: 'Vehicles',
      kinds: ['list', 'form'],
      title: 'Vehicles',
    })
    const enCode = inferredEn.files.map((file) => file.code).join('\n')
    expect(enCode).not.toMatch(/\p{Script=Arabic}/u)
    expect(enCode).toContain("label: 'Search'")
    expect(inferredEn.notes[0]).toMatch(
      /^REQUIRED.*\| 'vehicles\.read' \| 'vehicles\.write'/,
    )

    const inferredFa = scaffold({
      feature: 'Vehicles',
      kinds: ['list'],
      title: 'خودروها',
    })
    expect(fileCode(inferredFa, '/schemas.ts')).toContain("label: 'جستجو'")

    const explicitFa = scaffold({
      feature: 'Vehicles',
      kinds: ['list'],
      title: 'Vehicles',
      locale: 'fa',
    })
    expect(fileCode(explicitFa, '/schemas.ts')).toContain("label: 'جستجو'")
  })

  it('assembles a code route subtree with list, create and nested detail routes', () => {
    const result = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form', 'tabs'],
      layout: 'protected',
      client: '@/api/client',
      routing: 'code',
    })
    expect(result.files.every((file) => !file.path.startsWith('routes/'))).toBe(
      true,
    )
    const source = result.files.find((file) =>
      file.path.endsWith('/routes.tsx'),
    )!.code
    expect(source).not.toContain('createFileRoute')
    expect(source).toContain('getParentRoute: () => panelRoute')
    expect(source).toContain(
      'customerDetailRoute.addChildren([customerSummaryRoute, customerEditRoute])',
    )
    expect(source).toContain('validateSearch: customersSearch')
    expect(source).toContain(
      "lazyRouteComponent(() => import('./Page'), 'CustomersPage')",
    )
    expect(source).toContain(
      "import('./modules/Edit/Page'), 'CustomerEditPage'",
    )
    expect(source).not.toContain('import { CustomersPage }')
    expect(source).toContain(
      "import { panelRoute } from '@/modules/Panel/routes'",
    )
    expect(result.notes.join(' ')).toContain("trailingSlash: 'preserve'")
    expect(
      result.files.find((file) => file.path === 'modules/Customers/Page.tsx')
        ?.code,
    ).toContain("getRouteApi('/protected/customers/')")
    expect(
      result.files.find((file) => file.path.endsWith('/api.ts'))?.code,
    ).toContain("from '@/api/client'")
  })

  it.each(['Customer', 'Order', 'Category', 'Status', 'Staff', 'Person'])(
    'names the pages of a singular feature (%s) as ravand check expects',
    (feature) => {
      const { result, problems } = scaffoldAndCheck({
        feature,
        kinds: ['list', 'form', 'dialog', 'tabs'],
      })
      expect(problems).toEqual([])
      expect(fileCode(result, '/modules/Create/Page.tsx')).toContain(
        `export function ${feature}CreatePage()`,
      )
      expect(fileCode(result, '/modules/Detail/Page.tsx')).toContain(
        `export function ${feature}DetailPage()`,
      )
      expect(fileCode(result, '/modules/Edit/Page.tsx')).toContain(
        `export function ${feature}EditPage()`,
      )
      expect(
        result.files.find((f) => f.path === `modules/${feature}/Page.tsx`)!
          .code,
      ).toContain(`export function ${feature}Page()`)
      expect(fileCode(result, '/$id/edit.tsx')).toContain(
        `component: ${feature}EditPage,`,
      )
    },
  )

  it.each([
    ['Customers', 'Customer'],
    ['Categories', 'Category'],
    ['Statuses', 'Status'],
    ['OrderItems', 'OrderItem'],
  ])('passes ravand check for the plural %s', (feature, page) => {
    const { result, problems } = scaffoldAndCheck({
      feature,
      kinds: ['list', 'form', 'dialog', 'tabs'],
    })
    expect(problems).toEqual([])
    expect(fileCode(result, '/modules/Create/Page.tsx')).toContain(
      `export function ${page}CreatePage()`,
    )
  })

  it('passes ravand check with English labels and code routing', () => {
    const { problems } = scaffoldAndCheck({
      feature: 'Customer',
      kinds: ['list', 'form', 'tabs'],
      locale: 'en',
      routing: 'code',
    })
    expect(problems).toEqual([])
  })

  it('prefixes api.ts paths with /api by default', () => {
    const api = fileCode(
      scaffold({ feature: 'Customers', kinds: ['list', 'form'] }),
      '/api.ts',
    )
    expect(api).toContain('`/api/customers?${toSearchParams({')
    expect(api).toContain('`/api/customers/${id}`, { signal }')
    expect(api).toContain("request<Customer>('/api/customers', {")
    expect(
      scaffold({
        feature: 'Customers',
        kinds: ['list', 'form'],
        apiPrefix: '/api',
      }),
    ).toEqual(scaffold({ feature: 'Customers', kinds: ['list', 'form'] }))
  })

  it.each([
    ['', '/customers'],
    ['/', '/customers'],
    ['/v1', '/v1/customers'],
    ['v1/', '/v1/customers'],
    ['/api/v2//', '/api/v2/customers'],
    ['https://example.com/api', 'https://example.com/api/customers'],
  ])('uses the api prefix %j', (apiPrefix, endpoint) => {
    const result = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form'],
      apiPrefix,
    })
    const api = fileCode(result, '/api.ts')
    expect(api).toContain(`\`${endpoint}?\${toSearchParams({`)
    expect(api).toContain(`\`${endpoint}/\${id}\`, { signal }`)
    expect(api).toContain(`request<Customer>('${endpoint}', {`)
    const paths = [...api.matchAll(/request<[^>]+>\(\s*['`]([^'`$?]+)/g)]
    expect(paths).toHaveLength(4)
    for (const [, path] of paths)
      expect(path.replace('://', '')).not.toContain('//')
    expect(api.includes('/api')).toBe(endpoint.includes('/api'))
    expect(result.notes.join('\n')).toContain(`requests ${endpoint}`)
  })

  it('rejects an api prefix that is not a path', () => {
    expect(() =>
      scaffold({ feature: 'Customers', kinds: ['list'], apiPrefix: "/a'b" }),
    ).toThrow(/apiPrefix/)
  })

  it('scaffolds a minimal standalone panel for fa, en and any BCP 47 locale', () => {
    for (const [locale, expected] of [
      [
        'fa',
        {
          provider: 'fa-IR',
          lang: 'fa',
          dir: 'rtl',
          zod: 'fa',
          note: false,
        },
      ],
      [
        'en',
        {
          provider: 'en-US',
          lang: 'en',
          dir: 'ltr',
          zod: 'en',
          note: false,
        },
      ],
      [
        'de-DE',
        {
          provider: 'de-DE',
          lang: 'de-DE',
          dir: 'ltr',
          zod: 'de',
          note: true,
        },
      ],
      [
        'ar-EG',
        {
          provider: 'ar-EG',
          lang: 'ar-EG',
          dir: 'rtl',
          zod: 'ar',
          note: true,
        },
      ],
      [
        'pt-BR',
        {
          provider: 'pt-BR',
          lang: 'pt-BR',
          dir: 'ltr',
          zod: 'ptBR',
          note: true,
        },
      ],
      [
        'sr-RS',
        {
          provider: 'sr-RS',
          lang: 'sr-RS',
          dir: 'ltr',
          zod: 'en',
          note: true,
        },
      ],
    ] as const) {
      const { result, problems } = scaffoldAndCheck({
        kinds: ['panel'],
        locale,
      })
      // What is left to do: MSW's worker, and the translation of another language.
      expect(problems.map(({ rule }) => rule)).toEqual(
        expected.note ? ['mock-worker', 'panel-strings'] : ['mock-worker'],
      )
      expect(result.files.map((f) => f.path)).toEqual(
        expect.arrayContaining([
          '../package.json',
          '../.gitignore',
          '../pnpm-workspace.yaml',
          '../index.html',
          '../tsconfig.json',
          '../vite.config.ts',
          'styles/index.css',
          'main.tsx',
          'router.ts',
          'routes/__root.tsx',
          'routes/index.tsx',
          'routes/(app)/__layout.tsx',
          'routes/(app)/dashboard/index.tsx',
          'modules/Dashboard/Page.tsx',
          'modules/Panel/auth.ts',
          'modules/Panel/errors.ts',
          'modules/API/client.ts',
          'mocks/browser.ts',
          'mocks/handlers/index.ts',
        ]),
      )
      expect(fileCode(result, 'vite.config.ts')).not.toContain('ravand-source')
      expect(fileCode(result, 'main.tsx')).toContain(
        `z.locales.${expected.zod}()`,
      )
      const root = fileCode(result, '__root.tsx')
      expect(root).toContain(
        expected.note
          ? `<RavandProvider locale="${expected.provider}" strings={strings} uiStrings={uiStrings} errors={errors}>`
          : `<RavandProvider locale="${expected.provider}" errors={errors}>`,
      )
      expect(root).not.toContain(' dir=')
      expect(fileCode(result, 'index.html')).toContain(
        `<html lang="${expected.lang}" dir="${expected.dir}">`,
      )
      const notes = result.notes.join('\n')
      expect(notes).toContain('pnpm exec msw init public --save')
      expect(notes).toContain('vite build')
      expect(notes).not.toContain('tsr generate')
      expect(notes).not.toContain('@tanstack/charts')
      expect(notes.includes('currency="USD"')).toBe(locale !== 'fa')
      expect(notes.includes('uiStrings')).toBe(expected.note)
      expect(notes.includes('`strings`')).toBe(expected.note)
    }
    expect(() =>
      scaffold({ feature: 'Orders', kinds: ['panel', 'list'] }),
    ).toThrow(/on its own/)
    expect(() => scaffold({ kinds: ['panel'], locale: '123' })).toThrow(
      /Invalid locale/,
    )
    expect(() => scaffold({ kinds: ['panel'], locale: 'en_US' })).toThrow(
      /Invalid locale/,
    )
  })

  it("puts the panel's name in the page title and the shell", () => {
    const result = scaffold({
      kinds: ['panel'],
      title: "Ben & Jo's",
      locale: 'en',
    })
    expect(fileCode(result, 'index.html')).toContain(
      "<title>Ben &amp; Jo's</title>",
    )
    const pkg = JSON.parse(fileCode(result, 'package.json')) as {
      name: string
      private: boolean
      type: string
      scripts: Record<string, string>
    }
    expect(pkg.name).toBe('ben-jo-s')
    expect(pkg.private).toBe(true)
    expect(pkg.type).toBe('module')
    expect(pkg.scripts).toMatchObject({
      dev: 'vite',
      build: 'vite build && tsc --noEmit',
      preview: 'vite preview',
      'check-types': 'tsc --noEmit',
    })
    expect(fileCode(result, '.gitignore')).toContain('.tanstack')
    expect(fileCode(result, 'pnpm-workspace.yaml')).toContain('esbuild: true')
    expect(fileCode(result, 'PanelBrand.tsx')).toContain("{'Ben & Jo\\'s'}")
    expect(fileCode(result, '__layout.tsx')).toContain('bottomNavigation')
    // A Persian name makes a Persian panel and falls back to an ASCII npm package name.
    const fa = scaffold({ kinds: ['panel'], title: 'کلینیک مهر' })
    expect(fileCode(fa, '__root.tsx')).toContain('locale="fa-IR"')
    expect(
      (JSON.parse(fileCode(fa, 'package.json')) as { name: string }).name,
    ).toBe('admin-panel')
    // Non-pnpm package managers do not get pnpm-workspace.yaml.
    const npm = scaffold({ kinds: ['panel'], packageManager: 'npm' })
    expect(
      npm.files.some((file) => file.path === '../pnpm-workspace.yaml'),
    ).toBe(false)
  })

  it('writes every built-in text for a language the packages lack', () => {
    const code = fileCode(
      scaffold({ kinds: ['panel'], locale: 'ar-EG' }),
      'Panel/strings.ts',
    )
    for (const key of ['cancel', 'openRow', 'pageOf', 'Close', 'breadcrumb'])
      expect(code).toMatch(new RegExp(`^  ${key}: `, 'm'))
    expect(code).toContain("createRavandStrings('ar-EG')")
    expect(code).toContain('Arabic')
  })

  it('scaffolds a code-routed panel that its features plug into', () => {
    const { result, problems } = scaffoldAndCheck({
      kinds: ['panel'],
      routing: 'code',
    })
    expect(problems.map(({ rule }) => rule)).toEqual(['mock-worker'])
    const all = result.files.map(({ code }) => code).join('\n')
    expect(all).not.toMatch(/createFileRoute|routeTree\.gen|router-plugin/)
    expect(fileCode(result, 'Panel/routes.tsx')).toContain(
      'export const panelRoute = createRoute({',
    )
    expect(fileCode(result, 'router.ts')).toContain(
      'panelRoute.addChildren([dashboardRoute])',
    )
  })

  it('writes a CreateButton for a link, a dialog, and both', () => {
    const page = (kinds: ScaffoldOptions['kinds']) =>
      scaffold({ feature: 'Rooms', kinds }).files.find(
        ({ path }) => path === 'modules/Rooms/Page.tsx',
      )!.code
    expect(page(['list', 'form'])).toContain(`    <PageLayout
      actions={
        <CreateButton
          render={<Link to="/rooms/new" />}
          permission="rooms.write"
        >
          New room
        </CreateButton>
      }
    >`)
    expect(page(['list', 'dialog'])).toContain(
      'onClick={() => void showModal(CreateRoomDialog)}\n          permission=',
    )
    expect(page(['list', 'form', 'dialog'])).toContain('Quick add')
    expect(page(['list'])).not.toContain('CreateButton')
  })

  it('accepts any BCP 47 locale on features: fa* writes Persian, others English', () => {
    const faIr = scaffold({
      feature: 'Customers',
      kinds: ['list', 'tabs'],
      locale: 'fa-IR',
    })
    expect(fileCode(faIr, '/schemas.ts')).toContain("label: 'جستجو'")
    expect(fileCode(faIr, '/CustomerSummary.tsx')).toContain(
      "from '@bonyad/ui/locale'",
    )

    const de = scaffold({
      feature: 'Customers',
      kinds: ['list', 'form'],
      locale: 'de-DE',
    })
    expect(fileCode(de, '/schemas.ts')).toContain("label: 'Search'")
    expect(de.notes.join('\n')).toContain('translate')

    expect(() =>
      scaffold({ feature: 'Customers', kinds: ['list'], locale: '123' }),
    ).toThrow(/Invalid locale/)
  })

  it('matches zod exported locales', () => {
    expect([...ZOD_LOCALES].sort()).toEqual(Object.keys(z.locales).sort())
  })

  it('adds phone card roles, links names when tabs exist, and uses a primary CTA for dialog-only lists', () => {
    const dialogOnly = scaffold({
      feature: 'Customers',
      kinds: ['list', 'dialog'],
    })
    const cols = fileCode(dialogOnly, '/columns.tsx')
    expect(cols).toContain("meta: { card: 'title' }")
    expect(cols).toContain("meta: { card: 'badge' }")
    expect(cols).not.toContain('<Link')
    const page = fileCode(dialogOnly, '/Page.tsx')
    expect(page).toContain(
      'onClick={() => void showModal(CreateCustomerDialog)}',
    )
    expect(page).toContain('<CreateButton')
    expect(page).not.toContain('variant="outline"')

    const withTabs = scaffold({
      feature: 'Customers',
      kinds: ['list', 'tabs'],
    })
    expect(fileCode(withTabs, '/columns.tsx')).toContain('to="/customers/$id"')
    expect(fileCode(withTabs, 'modules/Customers/Page.tsx')).toContain(
      "useRememberList('customers', search)",
    )
    const detail = fileCode(withTabs, '/modules/Detail/Page.tsx')
    expect(detail).toContain('useRecordPager({')
    expect(detail).toContain('<RecordPager {...pager} record=')
    expect(fileCode(withTabs, '/$id/index.tsx')).toContain("hotkey: ['G', '1']")
    expect(fileCode(withTabs, 'customers/index.tsx')).toContain('hotkey:')

    const tabsWithEdit = scaffold({
      feature: 'Customers',
      kinds: ['tabs', 'form'],
    })
    expect(fileCode(tabsWithEdit, '/modules/Detail/Page.tsx')).not.toContain(
      'useRecordPager',
    )
    expect(fileCode(tabsWithEdit, '/$id/edit.tsx')).toContain(
      "hotkey: ['G', '2']",
    )

    expect(fileCode(dialogOnly, 'modules/Customers/Page.tsx')).not.toContain(
      'useRememberList',
    )
  })

  it('rejects unknown kinds', () => {
    expect(() =>
      scaffold({ feature: 'Customers', kinds: ['grid' as never] }),
    ).toThrow(/Unknown kind/)
    expect(() => scaffold({ feature: 'Customers', kinds: [] })).toThrow(
      /at least one/,
    )
  })

  it.each(['../evil', 'a/b', '(app)/../x', "app'inject", ''])(
    'rejects invalid layout %j',
    (layout) => {
      expect(() =>
        scaffold({ feature: 'Customers', kinds: ['list'], layout }),
      ).toThrow(/Invalid layout/)
      expect(() => scaffold({ kinds: ['panel'], layout })).toThrow(
        /Invalid layout/,
      )
    },
  )
})
