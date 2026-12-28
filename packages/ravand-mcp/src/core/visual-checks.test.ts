import { describe, expect, it } from 'vitest'

import {
  badgeColors,
  barsFromZero,
  cardTitles,
  donutNumbers,
  longMenuTitles,
  menuEntries,
  phoneCards,
  recordTitles,
  rialTexts,
  statusColors,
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
        `const C: Record<Status, string> = { paid: 'var(--chart-2)', late: 'var(--destructive)', draft: 'var(--muted-foreground)' }`,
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
