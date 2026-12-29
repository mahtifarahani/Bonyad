import { describe, expect, it } from 'vitest'

import {
  badgeColors,
  barsFromZero,
  cardTitles,
  dialogDuplicateCancel,
  donutNumbers,
  duplicateChartColors,
  fieldRows,
  formCards,
  formFooters,
  longMenuTitles,
  menuEntries,
  namedBadgeColors,
  persianMonthGrouping,
  phoneCards,
  recordTitles,
  rialTexts,
  sidebarGrids,
  statusColors,
  wideTables,
} from './visual-checks.js'

const count = (hits: unknown[]) => hits.length

describe('status-color', () => {
  const badges = badgeColors(
    new Map([
      [
        'a.ts',
        `const S: Record<Status, BadgeProps['color']> = { paid: 'success', late: 'destructive', draft: 'secondary' }`,
      ],
      [
        'b.ts',
        `const T = { up: { label: 'Up', color: 'success' }, down: { label: 'Down', color: 'warning' } }`,
      ],
    ]),
  )
  const run = (text: string) => count(statusColors(text, badges))

  it('compares a chart with the badges of the same statuses', () => {
    expect(
      run(
        `const C: Record<Status, string> = { paid: 'var(--chart-1)', late: 'var(--destructive)', draft: 'var(--muted-foreground)' }`,
      ),
    ).toBe(1)
    expect(
      run(
        `const C: ChartConfig = { up: { label: 'Up', color: 'var(--chart-1)' }, down: { label: 'D', color: 'var(--warning)' } }`,
      ),
    ).toBe(1)
  })

  it('accepts the badge colours, and records that are not these statuses', () => {
    expect(
      run(
        `const C = { paid: 'var(--success)', late: 'var(--color-destructive)', draft: 'var(--chart-5)' }`,
      ),
    ).toBe(0)
    // The chart shades of the same colours.
    expect(
      run(
        `const C = { paid: 'var(--chart-2)', late: 'var(--chart-5)', draft: 'var(--muted-foreground)' }`,
      ),
    ).toBe(0)
    expect(
      run(`const C = { paid: 'var(--chart-1)', late: 'var(--chart-2)' }`),
    ).toBe(0)
    expect(
      run(`const C = { sales: 'var(--chart-1)', tax: 'var(--chart-2)' }`),
    ).toBe(0)
  })
})

it('chart-numbers: a donut says its numbers and what they count', () => {
  const donut = (label: string, legend = '') =>
    count(
      donutNumbers(
        `radialArc(slices, {}), radialText([{ label: ${label} }], {}) ${legend}`,
      ),
    )
  expect(donut('t.formatNumber(total)', '<ChartLegend />')).toBe(2)
  expect(donut('`${formatNumber(total)} orders`')).toBe(0)
  expect(count(donutNumbers('barY(rows, {}) <ChartLegend />'))).toBe(0)
  expect(
    count(
      donutNumbers(
        'radialArc(a) ({ label: `${name} ${formatNumber(n)}` }) <ChartLegend />',
      ),
    ),
  ).toBe(0)
})

it('bar-zero: only a bar axis that starts elsewhere', () => {
  const run = (code: string) => count(barsFromZero(code))
  expect(run('barY(rows, {}) scaleLinear().domain([40, 100])')).toBe(1)
  expect(run('barY(rows, {}) scaleLinear().domain([Math.min(...v), 9])')).toBe(
    1,
  )
  expect(run('barY(rows, {}) scaleLinear().domain([0, 100])')).toBe(0)
  expect(run('barY(rows, {}) scaleLinear().domain([Math.min(0, a), 9])')).toBe(
    0,
  )
  expect(run('lineY(rows, {}) scaleLinear().domain([40, 100])')).toBe(0)
})

describe('record-title', () => {
  const file = 'routes/(app)/patients/$id/__layout.tsx'
  const all = new Set([file, 'routes/(app)/patients/__layout.tsx'])
  const route = (options: string, path = '/(app)/patients/$id') =>
    `export const Route = createFileRoute('${path}')({ staticData: { title: 'Patient' }, ${options} })`

  it('wants the record’s name and its list above it', () => {
    expect(count(recordTitles(file, route('loader: load,'), all))).toBe(1)
    expect(count(recordTitles(file, route('head: name,'), all))).toBe(0)
    expect(count(recordTitles(file, route('head: name,'), new Set()))).toBe(1)
  })

  it('leaves tabs and other pages alone', () => {
    const tab = 'routes/(app)/patients/$id/index.tsx'
    const code = `createFileRoute('/(app)/patients/$id/')({ staticData: { title: 'Summary', tab: { order: 1 } } })`
    expect(recordTitles(tab, code, all)).toEqual([])
    expect(
      recordTitles(tab, route('', '/(app)/patients/$id/edit'), all),
    ).toEqual([])
  })

  it('reads code routes too', () => {
    const run = (parent: string, path: string, head = '') =>
      count(
        recordTitles(
          'routes.tsx',
          `const a = createRoute({ getParentRoute: () => ${parent}, path: '${path}', staticData: { title: 'Patient' }, ${head} })`,
          new Set(),
        ),
      )
    expect(run('patientsRoute', '$id')).toBe(1)
    expect(run('panelRoute', '/patients/$id', 'head: name')).toBe(1)
    expect(run('patientsRoute', '$id', 'head: name')).toBe(0)
    expect(run('patientsRoute', 'new')).toBe(0)
  })
})

it('card-title: the name leads when the row has one', () => {
  const card = `{ header: 'x', meta: { card: 'title' } }`
  const run = (code: string) => count(cardTitles(code))
  expect(run(`col.accessor('sku', ${card}) col.accessor('name', {})`)).toBe(1)
  expect(run(`col.accessor('sku', {}) col.accessor('name', ${card})`)).toBe(0)
  expect(run(`col.accessor('code', ${card}) col.accessor('guest', {})`)).toBe(0)
})

it('money-unit: the word rial, not a word that contains it', () => {
  expect(count(rialTexts(`'مبلغ به ریال' 'ریالی' 'سریال'`))).toBe(2)
})

it('phone-cards: number cards are one per row on a phone', () => {
  const run = (cols: string, child = '<StatCard label="a" />') =>
    count(
      phoneCards('KpiGrid.tsx', `<div className="grid ${cols}">${child}</div>`),
    )
  expect(run('grid-cols-2 gap-3 xl:grid-cols-4')).toBe(1)
  expect(run('gap-3 sm:grid-cols-2 xl:grid-cols-4')).toBe(0)
  expect(run('grid-cols-2', '<dt>Name</dt>')).toBe(0)
})

it('short-title: only titles the bottom bar shows and cuts', () => {
  const route = (title: string, menu: string) =>
    `createRoute({ staticData: { title: '${title}', icon: A, menu: { ${menu} } } })`
  const run = (...routes: string[]) => {
    const text = routes.join('\n')
    return longMenuTitles(menuEntries(new Map([['r.tsx', text]])), 'r.tsx').map(
      ({ message }) => /"(.*)"/.exec(message)![1],
    )
  }
  const others = ['Orders', 'Returns', 'Reports', 'Settings', 'Products']
  const rest = others.map((title, i) => route(title, `order: ${i + 3}`))
  expect(
    run(
      route('Dashboard', "order: 1, shortTitle: 'Home'"),
      route('Customers', 'order: 2'),
      ...rest,
      route('Notifications', 'order: 9'),
    ),
  ).toEqual(['Customers'])
  // Two entries have the bar to themselves.
  expect(
    run(route('Dashboard', 'order: 1'), route('Customers', 'order: 2')),
  ).toEqual([])
  expect(
    run(
      route('تأمین‌کنندگان', 'order: 1'),
      route('مرجوعی‌ها', 'order: 2'),
      ...rest,
    ),
  ).toEqual(['تأمین‌کنندگان'])
})

describe('dialog-cancel', () => {
  it('flags onCancel passed to a form inside FormDialog', () => {
    const code = `
      <FormDialog title="ثبت ملک">
        <PropertyForm onSuccess={() => void modal.hide()} onCancel={() => void modal.hide()} />
      </FormDialog>
    `
    expect(count(dialogDuplicateCancel(code))).toBe(1)
  })

  it('flags a direct Cancel button or DialogClose inside FormDialog', () => {
    const code = `
      <FormDialog title="Create">
        <Form form={form}>
          <FormActions>
            <Button type="button" variant="ghost">انصراف</Button>
            <form.SubmitButton />
          </FormActions>
        </Form>
      </FormDialog>
    `
    expect(count(dialogDuplicateCancel(code))).toBe(1)
  })

  it('flags a form component with an unconditional Cancel button used inside FormDialog', () => {
    const dialogCode = `<FormDialog title="New"><ItemForm onSuccess={modal.hide} /></FormDialog>`
    const badForm = `export function ItemForm() { return <FormActions><form.SubmitButton /><Button>Cancel</Button></FormActions> }`
    const goodForm = `export function ItemForm({ onCancel }: Props) { return <FormActions><form.SubmitButton />{onCancel && <Button onClick={onCancel}>Cancel</Button>}</FormActions> }`
    expect(
      count(
        dialogDuplicateCancel(dialogCode, new Map([['ItemForm.tsx', badForm]])),
      ),
    ).toBe(1)
    expect(
      count(
        dialogDuplicateCancel(
          dialogCode,
          new Map([['ItemForm.tsx', goodForm]]),
        ),
      ),
    ).toBe(0)
  })

  it('accepts FormDialog with FormActions and no duplicate cancel', () => {
    const code = `
      <FormDialog title="New">
        <OrderForm onSuccess={() => void modal.hide()} />
      </FormDialog>
    `
    expect(count(dialogDuplicateCancel(code))).toBe(0)
  })
})

describe('duplicate-chart-color', () => {
  const named = namedBadgeColors(
    new Map([
      [
        'constants.ts',
        `export const PROPERTY_STATUS_COLORS = { available: 'success', reserved: 'warning', sold: 'info', rented: 'info', archived: 'secondary' }
         export const ORDER_STATUS_COLORS = { pending: 'warning', paid: 'success', shipped: 'info', cancelled: 'destructive' }`,
      ],
    ]),
  )

  it('flags duplicate var(--...) colour tokens in an inline chart map', () => {
    const bad = `const CHART_COLORS = { sold: 'var(--info)', rented: 'var(--color-info)', available: 'var(--success)' }`
    const good = `const CHART_COLORS = { sold: 'var(--info)', rented: 'var(--chart-3)', available: 'var(--success)' }`
    expect(count(duplicateChartColors(bad, named))).toBe(1)
    expect(count(duplicateChartColors(good, named))).toBe(0)
  })

  it('flags a chart using a badge status-colour map with duplicate colours', () => {
    const badChart = `import { PROPERTY_STATUS_COLORS } from '@/modules/Properties/constants'
      const c = (s) => PROPERTY_STATUS_COLORS[s]
      radialArc(slices, {})`
    const goodChart = `import { ORDER_STATUS_COLORS } from '@/modules/Orders/constants'
      const c = (s) => ORDER_STATUS_COLORS[s]
      radialArc(slices, {})`
    expect(count(duplicateChartColors(badChart, named))).toBe(1)
    const aliased = `import { PROPERTY_STATUS_COLORS as COLORS } from './constants'
      defineChart({ color: { range: Object.values(COLORS) } })`
    expect(count(duplicateChartColors(aliased, named))).toBe(1)
    expect(count(duplicateChartColors(goodChart, named))).toBe(0)
  })

  it('ignores `as const` before an export and unrelated badge maps in other modules', () => {
    const withAsConst = namedBadgeColors(
      new Map([
        [
          'modules/System/constants.ts',
          `export const STEPS = ['a', 'b'] as const
export const AI_STATUS_COLORS = { FAILED: 'destructive', TIMED_OUT: 'destructive' }`,
        ],
      ]),
    )
    expect([...withAsConst.keys()]).toEqual(['AI_STATUS_COLORS'])
    const unrelatedChart = `export function UsagePage() {
      const def = defineChart({ marks: [] })
      return <Chart definition={def} />
    }`
    expect(count(duplicateChartColors(unrelatedChart, withAsConst))).toBe(0)
  })
})

describe('wide-table', () => {
  const makeCols = (n: number) =>
    `export const cols = col.columns([${Array.from({ length: n }, (_, i) => `col.accessor('f${i}', {})`).join(', ')}, actionsColumn(() => null)])`

  it('suggests columnVisibility when >6 data columns have no hidden defaults', () => {
    const file = 'modules/Orders/components/OrdersTable/columns.tsx'
    const cols7 = makeCols(7)
    const cols6 = makeCols(6)
    expect(count(wideTables(file, cols7, new Map([[file, cols7]])))).toBe(1)
    expect(count(wideTables(file, cols6, new Map([[file, cols6]])))).toBe(0)
  })

  it('passes when the module configures columnVisibility', () => {
    const file = 'modules/Orders/components/OrdersTable/columns.tsx'
    const page = 'modules/Orders/Page.tsx'
    const cols8 = makeCols(8)
    const pageSrc = `useAppTable({ initialState: { columnVisibility: { f7: false } } })`
    expect(
      count(
        wideTables(
          file,
          cols8,
          new Map([
            [file, cols8],
            [page, pageSrc],
          ]),
        ),
      ),
    ).toBe(0)
  })

  it('detects columnVisibility in Sketch demo files/modules/<Feature>/ paths', () => {
    const file =
      'files/modules/Subscriptions/components/SubscriptionsTable/columns.tsx'
    const page = 'files/modules/Subscriptions/Page.tsx'
    const otherPage = 'files/modules/Invoices/Page.tsx'
    const cols8 = makeCols(8)
    const pageSrc = `useAppTable({ initialState: { columnVisibility: { f7: false } } })`
    expect(
      count(
        wideTables(
          file,
          cols8,
          new Map([
            [file, cols8],
            [page, pageSrc],
          ]),
        ),
      ),
    ).toBe(0)
    expect(
      count(
        wideTables(
          file,
          cols8,
          new Map([
            [file, cols8],
            [otherPage, pageSrc],
          ]),
        ),
      ),
    ).toBe(1)
  })

  it('passes when the table uses meta.hideBelow', () => {
    const file = 'modules/Orders/components/OrdersTable/columns.tsx'
    const colsWithHideBelow = `export const cols = col.columns([${Array.from({ length: 7 }, (_, i) => `col.accessor('f${i}', ${i === 6 ? "{ meta: { hideBelow: 'lg' } }" : '{}'})`).join(', ')}, actionsColumn(() => null)])`
    expect(
      count(
        wideTables(
          file,
          colsWithHideBelow,
          new Map([[file, colsWithHideBelow]]),
        ),
      ),
    ).toBe(0)
  })
})

describe('persian-month-group', () => {
  it('flags .slice(0, 7) and .getMonth() in chart, dashboard, and mock files', () => {
    const sliceCode = `const key = row.createdAt.slice(0, 7)`
    const monthCode = `const m = new Date(row.createdAt).getMonth()`
    expect(
      count(persianMonthGrouping('modules/Dashboard/api.ts', sliceCode)),
    ).toBe(1)
    expect(
      count(persianMonthGrouping('mocks/handlers/dashboard.ts', monthCode)),
    ).toBe(1)
    expect(
      count(
        persianMonthGrouping(
          'modules/Orders/components/Trend/Trend.tsx',
          `defineChart({}); const k = d.slice(0, 7)`,
        ),
      ),
    ).toBe(1)
    expect(
      persianMonthGrouping('modules/Dashboard/api.ts', sliceCode)[0]!.fix,
    ).toContain("Intl.DateTimeFormat('en-u-ca-persian'")
  })

  it('ignores non-chart/non-mock files and full-day local date formatting', () => {
    expect(
      count(
        persianMonthGrouping(
          'modules/Orders/utils.ts',
          `const key = row.createdAt.slice(0, 7)`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        persianMonthGrouping(
          'mocks/handlers/orders.ts',
          `const ymd = \`\${d.getFullYear()}-\${d.getMonth() + 1}-\${d.getDate()}\``,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        persianMonthGrouping(
          'modules/Dashboard/Page.tsx',
          `const previous = sum(days.slice(0, 7))`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        persianMonthGrouping(
          'modules/Reports/modules/Usage/Page.tsx',
          `const top = [...topicTotals.entries()].toSorted((a, b) => b[1] - a[1]).slice(0, 7)`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        persianMonthGrouping(
          'modules/Reports/modules/Usage/Page.tsx',
          `const month = date.toISOString().slice(0).slice(0, 7)`,
        ),
      ),
    ).toBe(1)
    // Date string expressions chained with parens are still flagged.
    expect(
      count(
        persianMonthGrouping(
          'modules/Reports/modules/Usage/Page.tsx',
          `const month = new Date(row.createdAt).toISOString().slice(0, 7)`,
        ),
      ),
    ).toBe(1)
  })
})

describe('sidebar-grid', () => {
  it('flags lg:grid-cols-4 and lg:grid-cols-2 on dashboard/summary card grids', () => {
    expect(
      count(
        sidebarGrids(
          'modules/Dashboard/components/KpiGrid/KpiGrid.tsx',
          `<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Card /></div>`,
        ),
      ),
    ).toBe(1)
    expect(
      count(
        sidebarGrids(
          'modules/Dashboard/Page.tsx',
          `<div className="grid gap-4 lg:grid-cols-2"><RevenueChart /></div>`,
        ),
      ),
    ).toBe(1)
    expect(
      count(
        sidebarGrids(
          'modules/Customers/modules/Detail/components/CustomerSummary/CustomerSummary.tsx',
          `<div className="grid gap-4 lg:grid-cols-2"><Card /></div>`,
        ),
      ),
    ).toBe(1)
  })

  it('accepts xl breakpoints, auth layouts, and form FieldGroups', () => {
    expect(
      count(
        sidebarGrids(
          'modules/Dashboard/components/KpiGrid/KpiGrid.tsx',
          `<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Card /></div>`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        sidebarGrids(
          'modules/Dashboard/Page.tsx',
          `<div className="grid gap-4 xl:grid-cols-2"><RevenueChart /></div>`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        sidebarGrids(
          'modules/Auth/Page.tsx',
          `<div className="grid min-h-dvh lg:grid-cols-2"><Card /></div>`,
        ),
      ),
    ).toBe(0)
    expect(
      count(
        sidebarGrids(
          'modules/Dashboard/FilterForm.tsx',
          `<FieldGroup className="grid gap-4 lg:grid-cols-2"><div /></FieldGroup>`,
        ),
      ),
    ).toBe(0)
  })
})

it('form-card: a form on a page is in a card', () => {
  const page = 'modules/Orders/modules/Create/Page.tsx'
  const form = `export function OrderForm() { return <Form form={form}><form.AppField name="code" /></Form> }`
  const hits = (text: string, source = form, file = page) =>
    formCards(file, text, new Map([['OrderForm.tsx', source]])).length
  const bare = '<PageLayout><OrderForm /></PageLayout>'
  expect(hits(bare)).toBe(1)
  expect(
    hits(
      '<PageLayout><Card><CardContent><OrderForm /></CardContent></Card></PageLayout>',
    ),
  ).toBe(0)
  // A form that brings its own card; a card below the fields doesn't count.
  expect(
    hits(bare, form.replace('<form.AppField', '<Card><form.AppField')),
  ).toBe(0)
  expect(hits(bare, form.replace('</Form>', '<Card /></Form>'))).toBe(1)
  // Fields written in the page itself.
  expect(hits('<Form form={form}><form.AppField name="q" /></Form>')).toBe(1)
  expect(
    hits('<Card><Form form={form}><form.AppField name="q" /></Form></Card>'),
  ).toBe(0)
  // A dialog is a surface of its own; a form without fields we can see is left alone.
  expect(hits('<FormDialog><OrderForm /></FormDialog>')).toBe(0)
  expect(hits(bare, 'export const other = 1')).toBe(0)
  expect(
    hits(bare, form, 'modules/Orders/components/OrderDialog/OrderDialog.tsx'),
  ).toBe(0)
})

it('field-row: fields side by side are aligned at the top', () => {
  const row = (classes: string, body = '<field.Input label="Qty" />') =>
    count(fieldRows(`<div className="${classes}"><div>x</div>${body}</div>`))
  expect(row('flex items-end gap-2')).toBe(1)
  expect(row('flex flex-col md:flex-row md:items-end')).toBe(1)
  expect(row('flex items-start gap-2')).toBe(0)
  // No labelled field inside, or only after the row.
  expect(row('flex items-end', '<Button />')).toBe(0)
  expect(
    count(
      fieldRows(
        '<div className="flex items-end"><Button /></div><field.Input label="Qty" />',
      ),
    ),
  ).toBe(0)
})

it('form-footer: the buttons are in the card of the fields', () => {
  const field = '<form.AppField name="code" />'
  const actions = '<FormActions sticky><form.SubmitButton /></FormActions>'
  expect(
    count(
      formFooters(`<Card><CardContent>${field}</CardContent></Card>${actions}`),
    ),
  ).toBe(1)
  expect(
    count(
      formFooters(`<Card><CardContent>${field}${actions}</CardContent></Card>`),
    ),
  ).toBe(0)
  // The page puts the card around this one.
  expect(count(formFooters(`<Form>${field}${actions}</Form>`))).toBe(0)
})
