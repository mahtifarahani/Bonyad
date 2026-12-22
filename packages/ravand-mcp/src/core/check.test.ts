import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { check, formatCheck, resolveSrc } from './check.js'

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
      'modules/Orders/ListPage.tsx': `import { DataTable } from '@bonyad/ravand'\nimport { Button } from '@bonyad/ui'\nimport { x } from '@bonyad/ravand/src/table'\nexport function OrdersListPage() {}\n`,
    })
    expect(rules(dir)).toEqual([
      'package-subpath modules/Orders/ListPage.tsx:1',
      'package-subpath modules/Orders/ListPage.tsx:2',
      'package-subpath modules/Orders/ListPage.tsx:3',
    ])
  })

  it('flags relative imports across modules and @/ inside a module', () => {
    const dir = app({
      'modules/Orders/ListPage.tsx': `import { auth } from '../Panel/auth'\nimport { ordersQuery } from '@/modules/Orders/api'\nexport function OrdersListPage() {}\n`,
      'routes/orders.tsx': `import { OrdersListPage } from '../modules/Orders/ListPage'\nexport const Route = createFileRoute('/orders')({ component: OrdersListPage })\n`,
    })
    expect(rules(dir)).toEqual([
      'module-import modules/Orders/ListPage.tsx:1',
      'module-import modules/Orders/ListPage.tsx:2',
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

  it('checks page names and component folders', () => {
    const dir = app({
      'modules/Orders/ListPage.tsx': 'export function OrderList() {}\n',
      'modules/Orders/DetailPage.tsx': 'export function OrderDetailPage() {}\n',
      'modules/Orders/Other.tsx': 'export function OrdersReportPage() {}\n',
      'modules/Orders/components/Thing.tsx': 'export const Thing = 1\n',
      'modules/Orders/components/thing/Thing.tsx': 'export const Thing = 1\n',
      'modules/Orders/components/OrderForm/OrderItems.tsx':
        'export const OrderItems = 1\n',
    })
    expect(rules(dir)).toEqual([
      'page-name modules/Orders/ListPage.tsx:1',
      'page-name modules/Orders/Other.tsx:1',
      'component-file modules/Orders/components/Thing.tsx:1',
      'component-file modules/Orders/components/thing/Thing.tsx:1',
    ])
  })

  it('accepts <Feature>Page.tsx exporting <Feature>Page and names exact target files for misplaced pages', () => {
    const dir = app({
      'modules/Dashboard/DashboardPage.tsx':
        'export function DashboardPage() {}\n',
      // The older name for the same file stays valid.
      'modules/Settings/SettingsPage.tsx':
        'export function SettingsSettingsPage() {}\n',
      'modules/Attendance/AttendancePage.tsx':
        'export function AttendancePage() {}\n',
      'modules/Grades/GradesPage.tsx': 'export function GradesPage() {}\n',
      'modules/Grades/GradePage.tsx': 'export function GradePage() {}\n',
      'modules/Reports/ReportsPage.tsx': 'export function WrongPage() {}\n',
      'modules/Courses/SummaryTab.tsx':
        'export function CoursesSummaryPage() {}\n',
    })
    const result = check(dir)
    expect(result.problems).toMatchObject([
      {
        rule: 'page-name',
        file: 'modules/Courses/SummaryTab.tsx',
        message: 'CoursesSummaryPage is a page: put it in SummaryPage.tsx',
        fix: 'Move CoursesSummaryPage into modules/Courses/SummaryPage.tsx.',
      },
      {
        rule: 'page-name',
        file: 'modules/Reports/ReportsPage.tsx',
        message: 'ReportsPage.tsx should export ReportsPage (or ReportPage)',
      },
    ])
  })

  it('keeps the HTTP client in api.ts, but lets anyone import its error class', () => {
    const dir = app({
      'modules/API/client.ts':
        'export async function request() { return fetch("/") }\nexport class ApiError extends Error {}\n',
      'modules/Orders/api.ts': `import { request } from '@/modules/API/client'\nexport const q = () => request()\n`,
      'modules/Orders/ListPage.tsx': `import { request } from '@/modules/API/client'\nexport function OrdersListPage() { void fetch('/x'); return request() }\n`,
      'modules/Panel/errors.ts': `import { ApiError } from '@/modules/API/client'\nimport type { request } from '@/modules/API/client'\nexport const e = ApiError\n`,
    })
    expect(rules(dir)).toEqual([
      'http-client modules/Orders/ListPage.tsx:1',
      'http-client modules/Orders/ListPage.tsx:2',
    ])
  })

  it('flags lucide and cva outside copied shadcn components', () => {
    const dir = app({
      'modules/Orders/components/A/A.tsx': `import { Plus } from 'lucide-react'\nimport { cva } from 'class-variance-authority'\n`,
      'components/ui/button.tsx': `import { cva } from 'class-variance-authority'\n`,
    })
    expect(rules(dir)).toEqual([
      'icons modules/Orders/components/A/A.tsx:1',
      'class-utils modules/Orders/components/A/A.tsx:2',
    ])
  })

  it('counts ravand-escape and requires a reason', () => {
    const dir = app({
      'modules/Orders/ListPage.tsx': [
        `// ravand-escape: legacy report embeds its own fetch until the API exists`,
        `const legacy = () => fetch('/legacy')`,
        `// ravand-escape:`,
        `export function OrdersListPage() {}`,
      ].join('\n'),
    })
    const result = check(dir)
    expect(result.escapes).toEqual([
      {
        file: 'modules/Orders/ListPage.tsx',
        line: 1,
        reason: 'legacy report embeds its own fetch until the API exists',
      },
    ])
    expect(result.problems.map((p) => p.rule)).toEqual(['escape-reason'])
  })

  it('flags export const *Page outside *Page.tsx files', () => {
    const dir = app({
      'modules/Orders/Other.tsx':
        'export const OrdersSummaryPage = () => null\n',
    })
    expect(rules(dir)).toEqual(['page-name modules/Orders/Other.tsx:1'])
  })

  it('normalizes the files filter and errors when 0 files match', () => {
    const dir = app({
      'modules/Orders/ListPage.tsx': 'export function OrdersListPage() {}\n',
      'modules/Logs/ListPage.tsx': 'export function LogsListPage() {}\n',
    })

    expect(check(dir, ['src/modules/Orders/ListPage.tsx']).files).toBe(1)
    expect(check(dir, ['./modules\\Orders\\ListPage.tsx']).files).toBe(1)
    expect(check(dir, [join(dir, 'modules/Orders/ListPage.tsx')]).files).toBe(1)
    expect(check(dir, ['src/modules/Orders/']).files).toBe(1)

    expect(() => check(dir, ['modules/DoesNotExist/ListPage.tsx'])).toThrow(
      /matched filter.*Example relative paths:.*modules\/Logs\/ListPage\.tsx/,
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
      'modules/Orders/components/Other/Other.tsx':
        'export function Other() { return <Slot asChild /> }\n',
    })

    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      [
        'base-ui-as-child modules/Orders/components/ActionLink/ActionLink.tsx:8',
      ],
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
      'modules/Orders/components/SafeForm/SafeForm.tsx': [
        `import { formOptions, type AnyFormApi } from '@tanstack/react-form'`,
        `// ravand-escape: low-level adapter`,
        `import { useForm } from '@tanstack/react-form'`,
        `export const x = [formOptions, useForm]`,
      ].join('\n'),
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
      'modules/Orders/ListPage.tsx': `export function OrdersListPage() { toast.success('ok') }\n`,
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
      'modules/Orders/ListPage.tsx': [
        `// fetch('/commented')`,
        `/* fetch('/block-commented') */`,
        `export function OrdersListPage() { return null }`,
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
    })
    const result = check(dir)
    expect(result.problems.map((p) => `${p.rule} ${p.file}:${p.line}`)).toEqual(
      ['column-label modules/Orders/components/OrdersTable/columns.tsx:9'],
    )
    expect(result.problems[0].fix).toContain('plain string header')
  })
})
