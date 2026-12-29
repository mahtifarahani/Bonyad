import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { check, formatCheck, panelLocale, resolveSrc } from './check.js'

const demoSrc = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../apps/demo/src',
)

function app(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'ravand-check-'))
  for (const [path, code] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), code)
  }
  dirs.push(dir)
  return dir
}
const dirs: string[] = []
afterAll(() =>
  dirs.forEach((dir) => rmSync(dir, { recursive: true, force: true })),
)

const rules = (dir: string) =>
  check(dir).problems.map((p) => `${p.rule} ${p.file}:${p.line}`)

describe('ravand check', () => {
  it('passes the demo panel (the reference app)', () => {
    const result = check(demoSrc)
    expect(result.problems).toEqual([])
    expect(result.files).toBeGreaterThan(30)
  })

  it('flags package imports that are not module subpaths', () => {
    const dir = app({
      'modules/Orders/Page.tsx': `import { DataTable } from '@bonyad/ravand'\nimport { Button } from '@bonyad/ui'\nimport { x } from '@bonyad/ravand/src/table'\nexport function OrdersPage() {}\n`,
    })
    expect(rules(dir)).toEqual([
      'package-subpath modules/Orders/Page.tsx:1',
      'package-subpath modules/Orders/Page.tsx:2',
      'package-subpath modules/Orders/Page.tsx:3',
    ])
  })

  it('flags relative imports across modules and @/ inside a module (including nested sub-modules)', () => {
    const dir = app({
      'modules/Orders/Page.tsx': `import { auth } from '../Panel/auth'\nimport { ordersQuery } from '@/modules/Orders/api'\nexport function OrdersPage() {}\n`,
      'modules/Orders/modules/Create/Page.tsx': `import { saveOrder } from '../../api'\nimport { auth } from '@/modules/Panel/auth'\nexport function OrderCreatePage() {}\n`,
      'routes/orders.tsx': `import { OrdersPage } from '../modules/Orders/Page'\nexport const Route = createFileRoute('/orders')({ component: OrdersPage })\n`,
    })
    expect(rules(dir)).toEqual([
      'module-import modules/Orders/Page.tsx:1',
      'module-import modules/Orders/Page.tsx:2',
      'module-import routes/orders.tsx:1',
    ])
  })

  it('keeps route files to route options', () => {
    const dir = app({
      'routes/orders.tsx': [
        `import { createFileRoute } from '@tanstack/react-router'`,
        `export const Route = createFileRoute('/orders')({ component: Page })`,
        `function Page() {`,
        `  const data = useQuery(q)`,
        `  return null`,
        `}`,
        `export const helper = 1`,
      ].join('\n'),
    })
    expect(rules(dir)).toEqual([
      'route-file routes/orders.tsx:7',
      'route-file routes/orders.tsx:4',
      'route-file routes/orders.tsx:3',
    ])
  })

  it('enforces recursive module pages, PascalCase module folders, and component barrels', () => {
    const dir = app({
      'modules/Orders/Page.tsx': 'export function OrderList() {}\n',
      'modules/Orders/ListPage.tsx': 'export function OrdersListPage() {}\n',
      'modules/Orders/DetailPage.tsx': 'export function OrderDetailPage() {}\n',
      'modules/Orders/modules/Detail/Page.tsx':
        'export function OrderDetailPage() {}\n',
      'modules/Orders/modules/Detail/modules/Edit/Page.tsx':
        'export function OrderEditPage() {}\n',
      'modules/Orders/modules/badName/Page.tsx':
        'export function OrdersBadNamePage() {}\n',
      'modules/Orders/modules/Loose.tsx': 'export const x = 1\n',
      'modules/Orders/Other.tsx': 'export function OrdersReportPage() {}\n',
      'modules/Orders/components/Thing.tsx': 'export const Thing = 1\n',
      'modules/Orders/components/thing/Thing.tsx': 'export const Thing = 1\n',
      'modules/Orders/components/NoBarrel/NoBarrel.tsx':
        'export const NoBarrel = 1\n',
      'modules/Orders/components/OrderForm/OrderForm.tsx':
        'export const OrderForm = 1\n',
      'modules/Orders/components/OrderForm/index.ts':
        "export { OrderForm } from './OrderForm'\n",
      'components/SharedCard/SharedCard.tsx': 'export const SharedCard = 1\n',
    })
    expect(rules(dir)).toEqual([
      'component-file components/SharedCard/SharedCard.tsx:1',
      'page-name modules/Orders/DetailPage.tsx:1',
      'page-name modules/Orders/ListPage.tsx:1',
      'page-name modules/Orders/Other.tsx:1',
      'page-name modules/Orders/Page.tsx:1',
      'component-file modules/Orders/components/NoBarrel/NoBarrel.tsx:1',
      'component-file modules/Orders/components/Thing.tsx:1',
      'component-file modules/Orders/components/thing/Thing.tsx:1',
      'module-folder modules/Orders/modules/Loose.tsx:1',
      'module-folder modules/Orders/modules/badName/Page.tsx:1',
      'page-name modules/Orders/modules/badName/Page.tsx:1',
    ])
  })

  it('names exact target paths for misplaced pages', () => {
    const dir = app({
      'modules/Dashboard/Page.tsx': 'export function DashboardPage() {}\n',
      'modules/Grades/Page.tsx': 'export function GradesPage() {}\n',
      'modules/Reports/Page.tsx': 'export function WrongPage() {}\n',
      'modules/Courses/SummaryTab.tsx':
        'export function CoursesSummaryPage() {}\n',
    })
    const result = check(dir)
    expect(result.problems).toMatchObject([
      {
        rule: 'page-name',
        file: 'modules/Courses/SummaryTab.tsx',
        message:
          'CoursesSummaryPage is a page: put it in modules/Courses/modules/Summary/Page.tsx',
        fix: 'Move CoursesSummaryPage into modules/Courses/modules/Summary/Page.tsx.',
      },
      {
        rule: 'page-name',
        file: 'modules/Reports/Page.tsx',
        message:
          'modules/Reports/Page.tsx should export ReportsPage (or ReportPage), not WrongPage',
      },
    ])
  })

  it('keeps the HTTP client in api.ts, but lets anyone import its error class', () => {
    const dir = app({
      'modules/API/client.ts':
        'export async function request() { return fetch("/") }\nexport class ApiError extends Error {}\n',
      'modules/Orders/api.ts': `import { request } from '@/modules/API/client'\nexport const q = () => request()\n`,
      'modules/Orders/modules/Detail/api.ts': `import { request } from '@/modules/API/client'\nexport const q = () => request()\n`,
      'modules/Orders/Page.tsx': `import { request } from '@/modules/API/client'\nexport function OrdersPage() { void fetch('/x'); return request() }\n`,
      'modules/Auth/session.ts': `import { request, setSessionRefresher } from '@/modules/API/client'\nsetSessionRefresher(async () => Boolean(await request('/auth/refresh')))\n`,
      'modules/Panel/auth.ts': `import { request } from '@/modules/API/client'\nexport const loadSession = () => request('/auth/me')\n`,
      'modules/Auth/Page.tsx': `import { request } from '@/modules/API/client'\nexport function AuthPage() { return request() }\n`,
      'modules/Panel/constants.ts': `export const load = () => fetch('/api/data')
`,
      'modules/Panel/errors.ts': `import { ApiError } from '@/modules/API/client'\nimport type { request } from '@/modules/API/client'\nexport const e = ApiError\n`,
    })
    expect(rules(dir)).toEqual([
      'http-client modules/Auth/Page.tsx:1',
      'http-client modules/Orders/Page.tsx:1',
      'http-client modules/Orders/Page.tsx:2',
      'http-client modules/Panel/constants.ts:1',
    ])
  })

  it('lets any file import only types from an HTTP library', () => {
    const dir = app({
      'modules/Panel/errors.ts': `import type { AxiosError } from 'axios'\nimport { type AxiosResponse } from 'axios'\nexport type E = AxiosError | AxiosResponse\n`,
      'utils/http.ts': `import axios, { type AxiosError } from 'axios'\nexport const a = axios\n`,
    })
    expect(rules(dir)).toEqual(['http-client utils/http.ts:1'])
  })

  it('takes only a component for a page, not a helper such as withPage', () => {
    const dir = app({
      'modules/Logs/search.ts':
        'export function withPage() {}\nexport const nextPage = 1\n',
    })
    expect(rules(dir)).toEqual([])
  })

  it('accepts a record whose list is further up, and still wants the list linked', () => {
    const record = (path: string) =>
      `export const Route = createFileRoute('/(app)${path}')({\n  staticData: { title: 'Turn' },\n  head: () => ({ meta: [] }),\n})\n`
    const layout = `export const Route = createFileRoute('/(app)/logs')({ staticData: { title: 'Logs' } })\n`
    const index = `export const Route = createFileRoute('/(app)/logs/')({})\n`
    const files = {
      'routes/(app)/logs/__layout.tsx': layout,
      'routes/(app)/logs/index.tsx': index,
      'routes/(app)/logs/turns/$id.tsx': record('/logs/turns/$id'),
    }
    expect(rules(app(files))).toEqual([])
    // `turns` has a list of its own, which the breadcrumb leaves out.
    expect(
      rules(
        app({
          ...files,
          'routes/(app)/logs/turns/index.tsx': `export const Route = createFileRoute('/(app)/logs/turns/')({})\n`,
        }),
      ),
    ).toEqual(['record-title routes/(app)/logs/turns/$id.tsx:1'])
  })

  it('flags lucide and cva outside copied shadcn components', () => {
    const dir = app({
      'modules/Orders/components/A/A.tsx': `import { Plus } from 'lucide-react'\nimport { cva } from 'class-variance-authority'\n`,
      'modules/Orders/components/A/index.ts': "export * from './A'\n",
      'components/ui/button.tsx': `import { cva } from 'class-variance-authority'\n`,
    })
    expect(rules(dir)).toEqual([
      'icons modules/Orders/components/A/A.tsx:1',
      'class-utils modules/Orders/components/A/A.tsx:2',
    ])
  })

  it('counts ravand-escape and requires a reason', () => {
    const dir = app({
      'modules/Orders/Page.tsx': [
        `// ravand-escape: legacy report embeds its own fetch until the API exists`,
        `const legacy = () => fetch('/legacy')`,
        `// ravand-escape:`,
        `export function OrdersPage() {}`,
      ].join('\n'),
    })
    const result = check(dir)
    expect(result.escapes).toEqual([
      {
        file: 'modules/Orders/Page.tsx',
        line: 1,
        reason: 'legacy report embeds its own fetch until the API exists',
      },
    ])
    expect(result.problems.map((p) => p.rule)).toEqual(['escape-reason'])
  })

  it('flags export const *Page outside Page.tsx files', () => {
    const dir = app({
      'modules/Orders/Other.tsx':
        'export const OrdersSummaryPage = () => null\n',
    })
    expect(rules(dir)).toEqual(['page-name modules/Orders/Other.tsx:1'])
  })

  it('normalizes the files filter and errors when 0 files match', () => {
    const dir = app({
      'modules/Orders/Page.tsx': 'export function OrdersPage() {}\n',
      'modules/Logs/Page.tsx': 'export function LogsPage() {}\n',
    })

    expect(check(dir, ['src/modules/Orders/Page.tsx']).files).toBe(1)
    expect(check(dir, ['./modules\\Orders\\Page.tsx']).files).toBe(1)
    expect(check(dir, [join(dir, 'modules/Orders/Page.tsx')]).files).toBe(1)
    expect(check(dir, ['src/modules/Orders/']).files).toBe(1)

    expect(() => check(dir, ['modules/DoesNotExist/Page.tsx'])).toThrow(
      /matched filter.*Example relative paths:.*modules\/Logs\/Page\.tsx/,
    )
  })

  it('guards resolveSrc against nonexistent paths', () => {
    const dir = app({ 'src/main.tsx': 'export {}\n' })
    expect(resolveSrc(dir)).toBe(join(dir, 'src'))
    expect(resolveSrc(join(dir, 'src'))).toBe(join(dir, 'src'))

    const missing = join(dir, 'nope-missing-app')
    expect(() => resolveSrc(missing)).toThrow(
      `Path not found: "${missing}". Pass the absolute path to the app folder (containing src/).`,
    )
  })

  it('detects flat dotted routes without a sibling layout', () => {
    const dir = app({
      'routes/__root.tsx':
        'export const Route = createRootRoute({ component: Root })\n',
      'routes/(app)/__layout.tsx':
        'export const Route = createFileRoute("/(app)")({})\n',
      'routes/(app)/orders.new.tsx':
        'export const Route = createFileRoute("/(app)/orders/new")({})\n',
      'routes/(app)/logs.tsx':
        'export const Route = createFileRoute("/(app)/logs")({})\n',
      'routes/(app)/logs.new.tsx':
        'export const Route = createFileRoute("/(app)/logs/new")({})\n',
      'routes/(app)/reports/index.lazy.tsx':
        'export const Route = createLazyFileRoute("/(app)/reports/")({})\n',
      'routes/(app)/legacy.view.tsx': [
        '// ravand-escape: intentional flat route kept for migration',
        'export const Route = createFileRoute("/(app)/legacy/view")({})',
      ].join('\n'),
    })

    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['flat-route routes/(app)/orders.new.tsx:1'],
    )
    expect(result.problems[0].fix).toContain('routes/(app)/orders/new.tsx')
    expect(result.escapes).toHaveLength(1)

    // Sibling layout detection still works when filtering to a single file.
    expect(check(dir, ['routes/(app)/logs.new.tsx']).problems).toEqual([])
  })

  it('flags Radix asChild in TSX files importing @bonyad/ui/*', () => {
    const dir = app({
      'modules/Orders/components/ActionLink/ActionLink.tsx': [
        `import { Button } from '@bonyad/ui/button'`,
        `// previously used asChild here`,
        `export function ActionLink() {`,
        `  /* <Button asChild /> */`,
        `  return (`,
        `    <>`,
        `      <p>Don't break comment stripping</p>`,
        `      <Button asChild><a href="/">Go</a></Button>`,
        `      // ravand-escape: third-party wrapper prop`,
        `      <Custom asChild />`,
        `    </>`,
        `  )`,
        `}`,
      ].join('\n'),
      'modules/Orders/components/ActionLink/index.ts':
        "export { ActionLink } from './ActionLink'\n",
      'modules/Orders/components/Other/Other.tsx':
        'export function Other() { return <Slot asChild /> }\n',
      'modules/Orders/components/Other/index.ts':
        "export { Other } from './Other'\n",
    })

    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['as-child modules/Orders/components/ActionLink/ActionLink.tsx:8'],
    )
    expect(result.problems[0].fix).toContain('render={<Link ... />}')
  })

  it('flags keydown listeners outside copied ui components', () => {
    const dir = app({
      'modules/Panel/components/Palette/Palette.tsx': [
        `export function Palette() {`,
        `  // window.addEventListener('keydown', open)`,
        `  useEffect(() => window.addEventListener("keydown", open), [])`,
        `  // ravand-escape: a canvas game loop reads raw keys`,
        `  document.addEventListener('keyup', move)`,
        `  return null`,
        `}`,
      ].join('\n'),
      'modules/Panel/components/Palette/index.ts':
        "export { Palette } from './Palette'\n",
      'components/ui/sidebar.tsx': `window.addEventListener('keydown', toggle)\n`,
    })
    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['keyboard-listener modules/Panel/components/Palette/Palette.tsx:3'],
    )
    expect(result.problems[0].fix).toContain('useHotkey')
  })

  it('flags direct useForm from @tanstack/react-form', () => {
    const dir = app({
      'modules/Orders/components/OrderForm/OrderForm.tsx': [
        `import { useForm } from '@tanstack/react-form'`,
        `// import { useForm } from '@tanstack/react-form'`,
        `export const f = useForm`,
      ].join('\n'),
      'modules/Orders/components/OrderForm/index.ts':
        "export { f } from './OrderForm'\n",
      'modules/Orders/components/SafeForm/SafeForm.tsx': [
        `import { formOptions, type AnyFormApi } from '@tanstack/react-form'`,
        `// ravand-escape: low-level adapter`,
        `import { useForm } from '@tanstack/react-form'`,
        `export const x = [formOptions, useForm]`,
      ].join('\n'),
      'modules/Orders/components/SafeForm/index.ts':
        "export { x } from './SafeForm'\n",
    })

    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['ravand-form modules/Orders/components/OrderForm/OrderForm.tsx:1'],
    )
    expect(result.problems[0].recipe).toBe('form')
    expect(result.problems[0].fix).toContain('useAppForm')
  })

  it('flags manual toast.success/error in modules/<Feature>/api.ts', () => {
    const dir = app({
      'modules/Orders/api.ts': [
        `export const deleteOrder = () => {`,
        `  // toast.success('commented out')`,
        `  toast.success('Deleted')`,
        `  toast.error('Failed')`,
        `  // ravand-escape: custom non-mutation toast`,
        `  toast.success('Escaped')`,
        `}`,
      ].join('\n'),
      'modules/Orders/Page.tsx': `export function OrdersPage() { toast.success('ok') }\n`,
    })

    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      [
        'mutation-toast modules/Orders/api.ts:3',
        'mutation-toast modules/Orders/api.ts:4',
      ],
    )
    expect(result.problems[0].recipe).toBe('bulk-and-row-actions')
    expect(result.problems[0].fix).toContain('mutationOptions')
  })

  it('ignores commented-out fetch() and route hooks', () => {
    const dir = app({
      'modules/Orders/Page.tsx': [
        `// fetch('/commented')`,
        `/* fetch('/block-commented') */`,
        `export function OrdersPage() { return null }`,
      ].join('\n'),
      'routes/(app)/orders/index.tsx': [
        `// const data = useQuery(q)`,
        `/* useEffect(() => {}, []) */`,
        `export const Route = createFileRoute('/(app)/orders/')({})`,
      ].join('\n'),
    })
    expect(check(dir).problems).toEqual([])
  })

  it('renders self-healing fix and recipe hints in formatCheck', () => {
    const dir = app({
      'modules/Orders/components/OrderForm/OrderForm.tsx': `import { useForm } from '@tanstack/react-form'\nexport const f = useForm\n`,
      'modules/Orders/components/OrderForm/index.ts': `export { f } from './OrderForm'\n`,
    })
    const result = check(dir)
    expect(result.problems.every((p) => Boolean(p.fix))).toBe(true)
    const formatted = formatCheck(result)
    expect(formatted).toContain(
      'modules/Orders/components/OrderForm/OrderForm.tsx:1  ravand-form  ',
    )
    expect(formatted).toContain(
      "  fix: Use useAppForm from '@bonyad/ravand/form' with form.AppField and field.<Input>. (recipe: form)",
    )
  })

  it('flags DataTableColumnHeader in a header function without meta.label', () => {
    const dir = app({
      'modules/Orders/components/OrdersTable/columns.tsx': [
        `import { createAppColumnHelper } from '@bonyad/ravand/table'`,
        `const col = createAppColumnHelper<{ code: string; total: number; createdAt: string }>()`,
        `export const columns = col.columns([`,
        `  col.accessor('code', {`,
        `    header: 'کد',`,
        `    cell: ({ cell }) => <cell.LtrCell />,`,
        `  }),`,
        `  col.accessor('total', {`,
        `    header: ({ header }) => <header.DataTableColumnHeader title="مبلغ" />,`,
        `    cell: ({ cell }) => <cell.MoneyCell />,`,
        `  }),`,
        `  col.accessor('createdAt', {`,
        `    header: ({ header }) => <header.DataTableColumnHeader title="تاریخ" />,`,
        `    cell: ({ cell }) => <cell.DateCell />,`,
        `    meta: { label: 'تاریخ' },`,
        `  }),`,
        `])`,
      ].join('\n'),
      'modules/Orders/components/OrdersTable/index.ts':
        "export { columns } from './columns'\n",
    })
    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['column-label modules/Orders/components/OrdersTable/columns.tsx:9'],
    )
    expect(result.problems[0].fix).toContain('plain string header')
  })

  it("flags a hand-made col.display({ id: 'actions' }) and suggests actionsColumn", () => {
    const dir = app({
      'modules/Orders/components/OrdersTable/columns.tsx': [
        `import { createAppColumnHelper } from '@bonyad/ravand/table'`,
        `const col = createAppColumnHelper<{ id: string }>()`,
        `export const columns = col.columns([`,
        `  col.display({`,
        `    id: 'actions',`,
        `    cell: () => null,`,
        `  }),`,
        `])`,
      ].join('\n'),
      'modules/Orders/components/OrdersTable/index.ts':
        "export { columns } from './columns'\n",
    })
    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['actions-column modules/Orders/components/OrdersTable/columns.tsx:4'],
    )
    expect(result.problems[0].fix).toContain('actionsColumn')
  })

  it("flags a list's create button that isn't a CreateButton", () => {
    const page = (name: string, body: string) =>
      `export function ${name}Page() {\n  return (\n${body}\n  )\n}\n`
    const dir = app({
      'modules/Orders/Page.tsx': page(
        'Orders',
        `<PageLayout actions={can('x') && (\n<Link to="/orders/new">New order</Link>)}>`,
      ),
      'modules/Trainers/Page.tsx': page(
        'Trainers',
        `<PageLayout actions={\n<Button onClick={() => add()}>\n<IconUserPlus /> New trainer</Button>}>`,
      ),
      'modules/Rooms/Page.tsx': page(
        'Rooms',
        `<PageLayout actions={<Button onClick={() => void showModal(CreateRoomDialog)}>New</Button>}>`,
      ),
      'modules/Settings/modules/Grades/Page.tsx': page(
        'SettingsGrades',
        `<div><Button onClick={() => void showModal(GradeDialog)}>\n<IconPlus />Grade</Button>\n<table.DataTable /></div>`,
      ),
      // Fine: the part itself, by hand with its key, no create button, a form's "add row".
      'modules/Customers/Page.tsx': page(
        'Customers',
        `<PageLayout actions={<><Button><IconPlus /></Button><CreateButton>New</CreateButton></>}>`,
      ),
      'modules/Tasks/Page.tsx': page(
        'Tasks',
        `useHotkey(ravandHotkeys.create, add), <PageLayout actions={<Button><IconPlus /><HotkeyKbd /></Button>}>`,
      ),
      'modules/Logs/Page.tsx': page(
        'Logs',
        `<PageLayout actions={<Button>Export</Button>}><table.DataTable />`,
      ),
      'modules/Orders/modules/Detail/Page.tsx': page(
        'OrderDetail',
        `<PageLayout actions={<Button><IconPlus /> Add a note</Button>}>`,
      ),
      'modules/Profile/Page.tsx': page(
        'Profile',
        `<PageLayout><Button><IconPlus /> Add a phone</Button>`,
      ),
    })
    expect(rules(dir)).toEqual([
      'create-button modules/Orders/Page.tsx:4',
      'create-button modules/Rooms/Page.tsx:3',
      'create-button modules/Settings/modules/Grades/Page.tsx:3',
      'create-button modules/Trainers/Page.tsx:5',
    ])
    expect(check(dir).problems[0].fix).toContain('<CreateButton render=')
  })

  it('says how to fix a missing worker, a vendor split by size and English texts', () => {
    const root = app({
      'src/mocks/browser.ts':
        'export const worker = setupWorker(...handlers)\n',
      'src/routes/__root.tsx':
        'const x = (\n  <RavandProvider locale="ar-EG" errors={errors}>\n)\n',
      'src/modules/Panel/strings.ts':
        "export const strings = {\n  cancel: 'Cancel',\n}\n",
      'vite.config.ts': [
        'export default defineConfig({ build: { rolldownOptions: { output: {',
        "  codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/,",
        '    maxSize: 300_000 }] },',
        '} } } })',
      ].join('\n'),
    })
    const src = join(root, 'src')
    expect(rules(src)).toEqual([
      'mock-worker mocks/browser.ts:1',
      'vendor-split ../vite.config.ts:3',
      'panel-strings routes/__root.tsx:2',
      'panel-strings modules/Panel/strings.ts:2',
    ])
    expect(formatCheck(check(src))).toContain('msw init public --save')
    // Only some files: nothing about the app as a whole.
    expect(check(src, ['routes']).problems).toEqual([])

    mkdirSync(join(root, 'public'))
    writeFileSync(join(root, 'public/mockServiceWorker.js'), '')
    writeFileSync(
      join(root, 'vite.config.ts'),
      "codeSplitting: { groups: [{ name: 'react', test: /react/ }] }",
    )
    expect(rules(src)).toEqual([
      'panel-strings routes/__root.tsx:2',
      'panel-strings modules/Panel/strings.ts:2',
    ])
  })

  it('finds a label record given to z.enum', () => {
    const src = join(
      app({
        'src/modules/Stays/schemas.ts': [
          'const a = {',
          '  status: z.enum(STATUSES).optional().meta({ options: STATUS_LABELS }),',
          "  kind: z.enum(kinds).optional().meta({ label: 'Kind', options: kinds }),",
          '}',
        ].join('\n'),
      }),
      'src',
    )
    expect(rules(src)).toEqual(['enum-labels modules/Stays/schemas.ts:3'])
  })

  it("reads the panel's locale", () => {
    const of = (attrs: string, html = '') =>
      panelLocale(
        join(
          app({
            'src/routes/__root.tsx': `<RavandProvider ${attrs}>`,
            'index.html': html,
          }),
          'src',
        ),
      )
    expect(of('locale="fa-IR"')).toBe('fa-IR')
    expect(of('errors={errors}')).toBe('en-US')
    expect(of('locale={LOCALE}', '<html lang="ar-EG" dir="rtl">')).toBe('ar-EG')
    expect(panelLocale(app({ 'main.tsx': 'x' }))).toBeUndefined()
    expect(panelLocale('/no/such/src')).toBeUndefined()
  })

  it('lets pages import types and helpers from modules/API, not the client', () => {
    const dir = app({
      'modules/API/client.ts': 'export const request = () => fetch(url)\n',
      'modules/API/model.ts': 'export const isOverdue = (x) => x.due < now\n',
      'modules/Orders/Page.tsx':
        "import { isOverdue } from '@/modules/API/model'\nimport { request } from '@/modules/API/client'\nexport function OrdersPage() {}\n",
    })
    expect(rules(dir)).toEqual(['http-client modules/Orders/Page.tsx:2'])
  })

  it("names the table's folder and barrel for its columns", () => {
    const dir = app({
      'modules/Invoices/components/InvoicesTable/columns.tsx':
        'export const invoiceColumns = []\n',
      'modules/Invoices/components/invoiceColumns/index.ts':
        "export { x } from './x'\n",
    })
    const [table, columns] = check(dir).problems
    expect(table.fix).toContain("export { invoiceColumns } from './columns'")
    expect(columns.fix).toContain(
      'modules/Invoices/components/InvoiceTable/columns.tsx',
    )
  })

  it('flags MoneyCell / formatMoney without currency on a non-Persian RavandProvider', () => {
    const missingCurrency = app({
      'routes/__root.tsx': [
        `import { RavandProvider } from '@bonyad/ravand/app'`,
        `export const Route = createRootRoute({ component: () => <RavandProvider locale="en-US"><Outlet /></RavandProvider> })`,
      ].join('\n'),
      'modules/Orders/components/OrdersTable/columns.tsx': [
        `export const columns = [{ cell: ({ cell }) => <cell.MoneyCell /> }]`,
      ].join('\n'),
      'modules/Orders/components/OrdersTable/index.ts':
        "export { columns } from './columns'\n",
      'modules/Orders/Page.tsx': [
        `import { useLocale } from '@bonyad/ui/locale'`,
        `export function OrdersPage() { const { formatMoney } = useLocale(); return formatMoney(1450) }`,
      ].join('\n'),
    })
    const flagged = check(missingCurrency)
    expect(
      flagged.problems.map((p) => `${p.rule} ${p.file}:${p.line}`),
    ).toEqual([
      'money-currency modules/Orders/Page.tsx:2',
      'money-currency modules/Orders/components/OrdersTable/columns.tsx:1',
    ])
    expect(flagged.problems[0].fix).toContain('currency')

    // With currency set on RavandProvider: clean.
    const withCurrency = app({
      'routes/__root.tsx': [
        `import { RavandProvider } from '@bonyad/ravand/app'`,
        `export const Route = createRootRoute({ component: () => <RavandProvider locale="en-US" currency="USD"><Outlet /></RavandProvider> })`,
      ].join('\n'),
      'modules/Orders/Page.tsx': `export function OrdersPage() { return <cell.MoneyCell /> }\n`,
    })
    expect(check(withCurrency).problems).toEqual([])

    // Persian panel defaults to toman: clean without currency.
    const persianPanel = app({
      'routes/__root.tsx': [
        `import { RavandProvider } from '@bonyad/ravand/app'`,
        `export const Route = createRootRoute({ component: () => <RavandProvider locale="fa-IR"><Outlet /></RavandProvider> })`,
      ].join('\n'),
      'modules/Orders/Page.tsx': `export function OrdersPage() { return <cell.MoneyCell /> }\n`,
    })
    expect(check(persianPanel).problems).toEqual([])

    // Explicit unit or Persian helper or custom strings on RavandProvider: clean.
    const withUnitOrPersian = app({
      'routes/__root.tsx': [
        `import { RavandProvider } from '@bonyad/ravand/app'`,
        `export const Route = createRootRoute({ component: () => <RavandProvider locale="en-US"><Outlet /></RavandProvider> })`,
      ].join('\n'),
      'modules/Orders/Page.tsx': [
        `import { formatMoney } from '@bonyad/ui/lib/persian'`,
        `export function OrdersPage() { return <>{formatMoney(100)}<cell.MoneyCell unit="Toman" /></> }`,
      ].join('\n'),
    })
    expect(check(withUnitOrPersian).problems).toEqual([])

    // The app's own formatMoney is none of our business.
    const ownFormatter = app({
      'routes/__root.tsx': `export const Route = createRootRoute({ component: () => <RavandProvider locale="en-US"><Outlet /></RavandProvider> })`,
      'modules/Orders/Page.tsx': [
        `import { formatMoney } from '@/utils/money'`,
        `export function OrdersPage() { return formatMoney(1450) }`,
      ].join('\n'),
    })
    expect(check(ownFormatter).problems).toEqual([])

    // currency after a prop that holds an arrow function.
    const arrowBeforeCurrency = app({
      'routes/__root.tsx': `export const Route = createRootRoute({ component: () => <RavandProvider locale="en-US" can={(p) => p === 'x'} currency="USD"><Outlet /></RavandProvider> })`,
      'modules/Orders/Page.tsx': `export function OrdersPage() { return <cell.MoneyCell /> }\n`,
    })
    expect(check(arrowBeforeCurrency).problems).toEqual([])
  })
})

const PAGE = `export function OrdersPage() { return <table.DataTableToolbar /> }
import { ordersSearch } from './schemas'
`
const CONSTANTS = `export const ORDER_COLORS = { paid: 'success', in_transit: 'info' }
export const ORDER_LABELS: Record<Status, string> = { paid: 'پرداخت‌شده', in_transit: 'در راه' }
export const ORDER_STATUSES = Object.keys(ORDER_LABELS) as [Status, ...Status[]]
`
const schemas = (filter: string) =>
  `import { ORDER_STATUSES } from './constants'
export const ordersSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: ${filter},
  },
  sort: ['total'],
})
`

describe('filter-options', () => {
  const problems = (filter: string, page = PAGE) =>
    check(
      app({
        'modules/Orders/constants.ts': CONSTANTS,
        'modules/Orders/schemas.ts': schemas(filter),
        'modules/Orders/Page.tsx': page,
      }),
    ).problems.filter(({ rule }) => rule === 'filter-options')

  it('gives the line to write for an enum filter without options', () => {
    const [problem, ...rest] = problems(
      "z\n      .array(z.enum(ORDER_STATUSES))\n      .optional()\n      .meta({ label: 'وضعیت' })",
    )
    expect(rest).toEqual([])
    expect(problem).toMatchObject({
      file: 'modules/Orders/schemas.ts',
      line: 5,
      message: expect.stringContaining('(paid, in_transit)'),
    })
    expect(problem!.fix).toContain(
      "Write .meta({ label: 'وضعیت', options: ORDER_LABELS }) and import { ORDER_LABELS } from './constants'.",
    )
  })

  it('finds the labels by their keys, and lists the values when there are none', () => {
    expect(
      problems("z.enum(['paid', 'in_transit']).optional()")[0]!.fix,
    ).toContain('options: ORDER_LABELS })')
    expect(
      problems(
        "z.enum(['low', 'high']).optional().meta({ label: 'اولویت' })",
      )[0]!.fix,
    ).toContain("options: { low: '…', high: '…' } })")
  })

  it.each([
    [
      "z.enum(ORDER_STATUSES).optional().meta({ label: 'x', options: ORDER_LABELS })",
    ],
    ['z.enum(ORDER_STATUSES).optional().meta({ hidden: true })'],
    ['z.enum(ORDER_STATUSES).optional().meta(hidden)'],
    ["z.enum(ORDER_STATUSES).optional().meta({ ...shared, label: 'x' })"],
    // Its options come from the server.
    ["z.array(z.string()).optional().meta({ label: 'محله' })"],
    // The values are the words the user reads.
    [
      "z.enum(['Ready for approval', 'Paid']).optional().meta({ label: 'Status' })",
    ],
  ])('says nothing about %s', (filter) => {
    expect(problems(filter)).toEqual([])
  })

  it('says nothing when the page draws its own filters', () => {
    const filter = "z.enum(ORDER_STATUSES).optional().meta({ label: 'x' })"
    const own = PAGE.replace(
      '<table.DataTableToolbar />',
      "<table.DataTableToolbar>{(bind) => <Status {...bind('status')} />}</table.DataTableToolbar>",
    )
    expect(problems(filter, own)).toEqual([])
    expect(
      problems(
        filter,
        PAGE.replace('<table.DataTableToolbar />', '<Filters />'),
      ),
    ).toEqual([])
  })
})

describe('package-export', () => {
  const problems = (code: string, files: Record<string, string> = {}) => {
    const dir = app({ 'src/hooks/x.ts': code, ...files })
    return check(join(dir, 'src')).problems
  }

  it('names the real exports for a guessed one, or where the name lives', () => {
    const found = problems(
      "import {\n  useAppTable,\n  DataTableFilters,\n  type RowActionProps,\n  CreateButton as New,\n} from '@bonyad/ravand/table'\n",
    )
    expect(found.map(({ rule, line }) => `${rule}:${line}`)).toEqual([
      'package-export:3',
      'package-export:5',
    ])
    expect(found[0]!.fix).toMatch(/^It exports DataTable/)
    expect(found[1]!.fix).toBe(
      "Import CreateButton from '@bonyad/ravand/layouts'.",
    )
  })

  it('takes the installed version at its word', () => {
    const installed = {
      'node_modules/@bonyad/ravand/package.json': JSON.stringify({
        exports: { './table': { types: './table.d.ts' } },
      }),
      'node_modules/@bonyad/ravand/table.d.ts':
        "export { type A, NewThing } from './x';\n",
    }
    const code = (name: string) =>
      `import { ${name} } from '@bonyad/ravand/table'\n`
    expect(problems(code('NewThing'), installed)).toEqual([])
    expect(problems(code('Gone'), installed)[0]!.fix).toContain('A, NewThing')
  })
})

describe('wrapper', () => {
  const found = (page: string) =>
    check(app({ 'modules/Orders/components/A/A.tsx': page }))
      .problems.filter(({ rule }) => rule === 'wrapper')
      .map(({ line, message }) => `${line} ${/<[^>]+>/.exec(message)![0]}`)
  const table = (jsx: string, before = '') => `export function A() {
  const table = useAppTable({ columns, data })
  ${before}
  return (
    ${jsx}
  )
}
`

  it('flags a part of a table outside its AppTable', () => {
    expect(
      found(
        table(`<PageLayout actions={can && <Button onClick={() => go()}>a</Button>}>
      <div>{view === 'table' && <table.DataTableToolbar />}</div>
      <table.AppTable><table.DataTable query={q} /></table.AppTable>
      <table.DataTablePagination />
    </PageLayout>`),
      ),
    ).toEqual(['6 <table.DataTableToolbar>', '8 <table.DataTablePagination>'])
    expect(
      found(`export function A() {
  const table = useAppTable<Order>({ data })
  if (small) {
    return <table.DataTable query={q} />
  }
  return <table.AppTable><table.DataTable query={q} /></table.AppTable>
}`),
    ).toEqual(['4 <table.DataTable>'])
  })

  it('flags a submit button outside its form', () => {
    const form = (jsx: string) => `export function A() {
  const form = useAppForm({ defaultValues })
  return (
    ${jsx}
  )
}`
    expect(
      found(
        form(
          '<div><Form form={form}><X /></Form><FormActions><form.SubmitButton>Save</form.SubmitButton></FormActions></div>',
        ),
      ),
    ).toEqual(['4 <form.SubmitButton>'])
    for (const jsx of [
      '<Form form={form}><FormActions><form.SubmitButton>Save</form.SubmitButton></FormActions></Form>',
      '<form.AppForm><form.SubmitButton /></form.AppForm>',
      '<OrderShell form={form}><form.SubmitButton /></OrderShell>',
    ])
      expect(found(form(jsx))).toEqual([])
  })

  it('flags a part in a prop of a layout, whose children have the wrapper', () => {
    const page = (jsx: string) =>
      found(
        `import { PageLayout } from '@bonyad/ravand/layouts'\n${table(jsx)}`,
      )
    const list =
      '<table.AppTable><table.DataTable query={q} /></table.AppTable>'
    expect(
      page(
        `<PageLayout actions={can && (<><table.DataTableViewOptions /></>)}>${list}</PageLayout>`,
      ),
    ).toEqual(['6 <table.DataTableViewOptions>'])
    for (const jsx of [
      `<table.AppTable><PageLayout actions={<table.DataTableViewOptions />}><table.DataTable query={q} /></PageLayout></table.AppTable>`,
      `<PageLayout actions={<Menu extra={<table.DataTableViewOptions />} />}>${list}</PageLayout>`,
      `<PageLayout actions={<Menu table={table}><table.DataTableViewOptions /></Menu>}>${list}</PageLayout>`,
    ])
      expect(page(jsx)).toEqual([])
  })

  it('says nothing when something else may put the part inside', () => {
    for (const page of [
      // A prop, a variable, a callback, an argument.
      table('<Shell toolbar={<table.DataTableToolbar />} />'),
      table(
        '<table.AppTable>{bar}</table.AppTable>',
        'const bar = <table.DataTableToolbar />',
      ),
      table(
        '<table.AppTable>{bar()}</table.AppTable>',
        'const bar = () => { return <table.DataTableToolbar /> }',
      ),
      table(
        '<table.AppTable>{bar}</table.AppTable>',
        'let bar; if (wide) bar = <table.DataTableToolbar />',
      ),
      table(
        '<table.AppTable>{wrap(<table.DataTableToolbar />)}</table.AppTable>',
      ),
      // A component that gets the table, or one that is given it.
      table('<Shell table={table}><table.DataTable query={q} /></Shell>'),
      'export function A({ table }) { return <table.DataTable query={q} /> }',
    ])
      expect(found(page)).toEqual([])
  })
})

describe('cell-digits', () => {
  const lines = (locale: string) =>
    check(
      app({
        'main.tsx': `<RavandProvider locale="${locale}" currency="USD" strings={s} uiStrings={u} />`,
        'modules/A/components/T/columns.tsx': `col.accessor('guardianPhone', { header: 'a', cell: ({ cell }) => <cell.LtrCell /> })
col.accessor('national_id', { cell: ({ cell }) => <cell.LtrCell className="x" /> })
col.accessor('phone', { cell: ({ cell }) => <cell.LtrCell digits /> })
col.accessor('sku', { cell: ({ cell }) => <cell.LtrCell /> })
col.accessor('phoneModel', { cell: ({ cell }) => <cell.LtrCell /> })
`,
      }),
    )
      .problems.filter(({ rule }) => rule === 'cell-digits')
      .map(({ line }) => line)

  it('wants digits for phones and IDs, only in Persian', () => {
    expect(lines('fa-IR')).toEqual([1, 2])
    expect(lines('fa-IR-u-nu-latn')).toEqual([])
    expect(lines('en-US')).toEqual([])
  })

  it('takes the locale from the caller when no provider says it', () => {
    const dir = app({
      'modules/A/components/T/T.tsx': `<dd>{patient.phone}</dd>
<dd>{formatDigits(patient.phone)}</dd>
<dd>{patient.name}</dd>
<dd>مبلغ به ریال</dd>`,
      'modules/A/components/T/index.ts': '',
    })
    const found = (locale?: string) =>
      check(dir, undefined, { locale }).problems.map(
        ({ rule, line }) => `${rule} ${line}`,
      )
    expect(found('fa-IR')).toEqual(['cell-digits 1', 'money-unit 4'])
    expect(found()).toEqual([])
  })
})

describe('mock-path', () => {
  const run = (api: string, extra: Record<string, string> = {}) => {
    const { problems, suggestions } = check(
      join(
        app({
          'src/mocks/handlers/orders.ts': `http.get('/api/orders', a)
http.get<{ id: string }>('/api/orders/:id', b)`,
          'src/modules/API/client.ts': `export async function request(path, init) { const res = await fetch(path, init) }`,
          'src/modules/Orders/api.ts': `import { request } from '@/modules/API/client'\n${api}`,
          ...extra,
        }),
        'src',
      ),
    )
    const own = ({ rule }: { rule: string }) => rule === 'mock-path'
    return [
      ...problems.filter(own).map((p) => `P${p.line} ${p.fix!.split('.')[0]}`),
      ...suggestions
        .filter(own)
        .map((p) => `s${p.line} ${p.message.split(':')[0]}`),
    ]
  }

  it('names the path with the handler’s prefix', () => {
    expect(
      run(`request<{ items: Order[] }>(\n  \`/orders?\${toSearchParams({ a: 1 })}\`, { signal })
request<Order>(\`/orders/\${id}\`)`),
    ).toEqual([
      'P3 Request /api/orders, and correct the other path of this file the same way',
    ])
    expect(run("request('/v1/api/orders')")).toEqual(['P2 Request /api/orders'])
  })

  it('takes only a plain prefix for the same path, not another resource', () => {
    const handlers = (...paths: string[]) => ({
      'src/mocks/handlers/orders.ts': paths
        .map((path) => `http.get('${path}', a)`)
        .join('\n'),
    })
    const missing = ['s2 no mock handler answers /status']
    for (const paths of [
      ['/api/orders', '/api/orders/:id/status'],
      ['/api/orders/status', '/api/orders'],
      ['/api/orders/status'],
    ])
      expect(run("request('/status')", handlers(...paths))).toEqual(missing)
    expect(run("request('/api/orders/1/status')", handlers('/status'))).toEqual(
      ['s2 no mock handler answers /api/orders/1/status'],
    )
    expect(run("request('/products')", handlers('/api/v1/products'))).toEqual([
      'P2 Request /api/v1/products',
    ])
    expect(
      run("request('/products')", handlers('/shop/products', '/shop/orders')),
    ).toEqual(['P2 Request /shop/products'])
  })

  it('suggests a handler for a path that has none', () => {
    expect(run("request('/api/invoices')")).toEqual([
      's2 no mock handler answers /api/invoices',
    ])
  })

  it('says nothing when it is not sure', () => {
    expect(
      run("request('/api/orders?all=1'); request(`/api/orders/${id}`)"),
    ).toEqual([])
    expect(
      run('request(`/api/${name}`); request(path); navigate("/orders")'),
    ).toEqual([])
    const wrong = "request('/orders')"
    const unsure: Record<string, string>[] = [
      {
        'src/modules/API/client.ts':
          'export const request = (path) => fetch(BASE + path)',
      },
      { 'src/mocks/handlers/more.ts': 'http.get(`${API}/x`, a)' },
      { 'src/mocks/handlers/more.ts': "http.get('*/orders', a)" },
      {
        'vite.config.ts':
          "export default { server: { proxy: { '/orders': 'x' } } }",
      },
    ]
    for (const extra of unsure) expect(run(wrong, extra)).toEqual([])
  })
})

describe('blank-page', () => {
  const lines = (body: string) =>
    check(
      app({
        'modules/Settings/Page.tsx': `export function SettingsPage() {
${body}
  return <PageLayout />
}
`,
      }),
    ).problems.map(
      ({ rule, line, fix }) =>
        `${rule}:${line} ${/useSuspenseQuery\(.*?\) without/.exec(fix!)?.[0]}`,
    )

  it('flags a page that is null until its data is there', () => {
    expect(
      lines(`  const settings = useQuery(settingsQuery(id))
  if (!settings.data) return null`),
    ).toEqual(['blank-page:3 useSuspenseQuery(settingsQuery(id)) without'])
    expect(
      lines(`  const { data: order } = useQuery(orderQuery())
  if (!order) {
    return null
  }`),
    ).toEqual(['blank-page:3 useSuspenseQuery(orderQuery()) without'])
  })

  it('leaves a page that shows its states, and other nulls', () => {
    for (const body of [
      `  const a = useQuery(q())
  if (a.isError) return <Failed />
  if (!a.data) return null`,
      `  const { data: a } = useSuspenseQuery(q())
  if (!a) return null`,
      `  const a = useQuery(q())
  const rows = list.map((row) => {
    if (!a.data) return null
  })`,
    ])
      expect(lines(body)).toEqual([])
  })
})

describe('suggestions', () => {
  it('names an older way without failing the check', () => {
    const result = check(
      app({
        'modules/Orders/Page.tsx': `export function OrdersPage() {
  useHotkey(ravandHotkeys.create, create)
  return <PageLayout actions={<Button><IconPlus />New<HotkeyKbd hotkey={ravandHotkeys.create} /></Button>} />
}
`,
        'modules/Panel/errors.ts': `export const errors = {
  toMessage: (error) =>
    error instanceof Error ? error.message : 'خطا',
}
`,
      }),
    )
    expect(result.problems).toEqual([])
    expect(
      result.suggestions.map(({ rule, line }) => `${rule}:${line}`),
    ).toEqual(['create-button:2', 'error-message:2'])
    expect(formatCheck(result)).toContain('suggestions (2)')
    expect(formatCheck(result)).toContain('0 problems')
  })

  it('has none for an API error of its own, or a CreateButton', () => {
    expect(
      check(
        app({
          'modules/Orders/Page.tsx': `export function OrdersPage() { useHotkey(ravandHotkeys.create, x); return <CreateButton>New</CreateButton> }`,
          'modules/Panel/errors.ts': `export const errors = { toMessage: (e) => e instanceof ApiError ? e.message : 'خطا' }`,
        }),
      ).suggestions,
    ).toEqual([])
  })
})

describe('tab-index', () => {
  it('flags a tab layout route without an index route', () => {
    const dir = app({
      'routes/(app)/orders/__layout.tsx': '',
      'modules/Orders/modules/Detail/Page.tsx': `import { TabLayout } from '@bonyad/ravand/layouts'\nexport function OrderDetailPage() { return <TabLayout /> }\n`,
      'routes/(app)/orders/$id/__layout.tsx': `import { createFileRoute } from '@tanstack/react-router'\nimport { OrderDetailPage } from '@/modules/Orders/modules/Detail/Page'\nexport const Route = createFileRoute('/(app)/orders/$id')({ component: OrderDetailPage })\n`,
      'routes/(app)/orders/$id/overview.tsx': `import { createFileRoute } from '@tanstack/react-router'\nexport const Route = createFileRoute('/(app)/orders/$id/overview')({ staticData: { tab: { label: 'Overview', order: 1 } } })\n`,
    })
    expect(rules(dir)).toEqual([
      'tab-index routes/(app)/orders/$id/__layout.tsx:3',
    ])
  })

  it('passes when an index route or beforeLoad redirect exists', () => {
    const withIndex = app({
      'routes/(app)/settings/__layout.tsx': `import { TabLayout } from '@bonyad/ravand/layouts'\nimport { createFileRoute } from '@tanstack/react-router'\nexport const Route = createFileRoute('/(app)/settings')({ component: TabLayout })\n`,
      'routes/(app)/settings/index.tsx': `import { createFileRoute } from '@tanstack/react-router'\nexport const Route = createFileRoute('/(app)/settings/')({ staticData: { tab: { label: 'General', order: 1 } } })\n`,
    })
    expect(rules(withIndex)).toEqual([])

    const withRedirect = app({
      'routes/(app)/settings/__layout.tsx': `import { TabLayout } from '@bonyad/ravand/layouts'\nimport { createFileRoute, redirect } from '@tanstack/react-router'\nexport const Route = createFileRoute('/(app)/settings')({ beforeLoad: () => { throw redirect({ to: '/settings/general' }) }, component: TabLayout })\n`,
      'routes/(app)/settings/general.tsx': `import { createFileRoute } from '@tanstack/react-router'\nexport const Route = createFileRoute('/(app)/settings/general')({ staticData: { tab: { label: 'General', order: 1 } } })\n`,
    })
    expect(rules(withRedirect)).toEqual([])
  })
})

describe('utc-day', () => {
  it('flags toISOString().slice(0, 10) built from local time as a suggestion', () => {
    const res = check(
      app({
        'modules/Orders/schemas.ts': `export const today = () => new Date().toISOString().slice(0, 10)
export const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString().slice(0, 10)
export const nextMonth = () => {
  const d = new Date()
  d.setMonth(d.getMonth() + 1)
  return d.toISOString().slice(0, 10)
}
`,
      }),
    )
    expect(res.problems).toEqual([])
    expect(res.suggestions.map((s) => `${s.rule}:${s.line}`)).toEqual([
      'utc-day:1',
      'utc-day:2',
      'utc-day:6',
    ])
  })

  it('ignores pure UTC arithmetic and Date parameters', () => {
    const res = check(
      app({
        'modules/Hotel/model.ts': `export const iso = (date: Date) => date.toISOString().slice(0, 10)
export function addDays(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}
export const fromUtc = (y: number, m: number) => new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10)
`,
      }),
    )
    expect(res.suggestions).toEqual([])
  })
})

describe('conditional-required', () => {
  it('warns when a required schema field is rendered only under a condition', () => {
    const res = check(
      app({
        'modules/Members/schemas.ts': `import * as z from 'zod'
export const memberFormSchema = z.object({
  name: z.string().min(1),
  freezeUntil: z.string(),
  notes: z.string().optional(),
})
`,
        'modules/Members/components/MemberForm/index.ts': `export { MemberForm } from './MemberForm'\n`,
        'modules/Members/components/MemberForm/MemberForm.tsx': `import { Form, useAppForm } from '@bonyad/ravand/form'
import { memberFormSchema } from '../../schemas'
export function MemberForm() {
  const form = useAppForm({
    defaultValues: { name: '', freezeUntil: undefined, notes: '' },
    validators: { onChange: memberFormSchema },
  })
  return (
    <Form form={form}>
      <form.AppField name="name">{(f) => <f.Input />}</form.AppField>
      <form.Subscribe selector={(s) => s.values.name}>
        {(name) =>
          name === 'frozen' ? (
            <form.AppField name="freezeUntil">{(f) => <f.DatePicker />}</form.AppField>
          ) : null
        }
      </form.Subscribe>
      <form.Subscribe selector={(s) => s.values.name}>
        {(name) =>
          name === 'frozen' ? (
            <form.AppField name="notes">{(f) => <f.Textarea />}</form.AppField>
          ) : null
        }
      </form.Subscribe>
    </Form>
  )
}
`,
      }),
    )
    expect(res.problems).toEqual([])
    expect(res.suggestions.map((s) => `${s.rule}:${s.line}`)).toEqual([
      'conditional-required:14',
    ])
  })
})

it('suggests softer status backgrounds and removing duplicate table cards', () => {
  const result = check(
    app({
      'modules/Orders/Page.tsx': `export function OrdersPage() {
      return <><div className={cn("bg-card p-4")}>
        <div className="hover:bg-warning/60" />
        <table.DataTable />
      </div>
      <Card><DataTable /></Card>
      <table.DataTable /><Card><table.DataTableToolbar /></Card>
      <div className="bg-warning/10 tone-info bg-tone-soft/16">bg-info/60</div></>
    }`,
    }),
  )
  expect(result.problems).toEqual([])
  expect(result.suggestions.map((p) => [p.rule, p.line]).sort()).toEqual([
    ['status-tint', 3],
    ['table-card', 4],
    ['table-card', 6],
  ])
  expect(
    result.suggestions.find((p) => p.rule === 'status-tint')?.fix,
  ).toContain('tone-warning bg-tone-soft')
})
