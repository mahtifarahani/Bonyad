import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { afterAll, describe, expect, it } from 'vitest'

import { check } from './check.js'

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
})
