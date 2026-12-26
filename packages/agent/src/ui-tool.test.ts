import { describe, expect, it, vi } from 'vitest'

import { card, createUiTool, list, metric, type UiViewState } from './index'
import { resolveRange } from './range'

const revenue = metric({
  title: 'درآمد',
  about: 'money from paid orders',
  unit: 'money',
  by: ['day', 'status'],
  tell: true,
  load: async ({ by }) => ({
    value: 1_250_000,
    previous: 1_000_000,
    points: by ? [{ x: '2026-12-27', y: 5 }] : undefined,
  }),
})
const waiting = list({
  title: 'سفارش‌های در انتظار',
  about: 'orders waiting for payment',
  columns: [{ key: 'code', label: 'شماره' }],
  load: async () => ({ rows: [{ code: 'A-1' }], total: 12 }),
})
const order = card({
  title: 'سفارش',
  about: 'where one order is',
  id: 'the order number',
  load: async ({ id }) =>
    id === 'A-1' ? { status: 'در راه', phone: '0912' } : null,
  render: () => null,
  tell: ({ status }) => `status: ${status}`,
})
const actions = {
  support: { label: 'پشتیبانی', about: 'when stuck', run: () => {} },
}

const tool = createUiTool({
  name: 'panel.show_ui',
  locale: 'fa-IR',
  sources: { revenue, waiting, order },
  actions,
})

type Node = Record<string, unknown>

/** What a strict host refuses: unions, references, a value with no bound, more than three levels. */
function refusals(node: Node, path = 'root', depth = 0): string[] {
  const forbidden = [
    '$ref',
    '$defs',
    'oneOf',
    'anyOf',
    'allOf',
    'not',
    'pattern',
  ]
  const problems = forbidden.filter((word) => word in node)
  if (depth > 3) problems.push('too deep')
  const own = () => problems.map((problem) => `${path}: ${problem}`)
  if (node.type === 'object') {
    const properties = Object.entries(node.properties as Record<string, Node>)
    if (node.additionalProperties !== false) problems.push('open')
    if (!properties.length || properties.length > 24)
      problems.push('properties')
    return [
      ...own(),
      ...properties.flatMap(([key, child]) =>
        refusals(child, `${path}.${key}`, depth + 1),
      ),
    ]
  }
  if (node.type === 'array') {
    if (!((node.maxItems as number) <= 100)) problems.push('maxItems')
    return [...own(), ...refusals(node.items as Node, `${path}[]`, depth + 1)]
  }
  if (node.type === 'string') {
    if (!((node.maxLength as number) <= 4_096)) problems.push('maxLength')
  } else if (node.type !== 'boolean') problems.push(`type ${String(node.type)}`)
  return own()
}

describe('what the model is told', () => {
  it('is a schema any host takes, with and without sources', () => {
    expect(refusals(tool.parameters)).toEqual([])
    expect(refusals(createUiTool({}).parameters)).toEqual([])
    expect(JSON.stringify(createUiTool({}).parameters)).not.toContain(
      '"source"',
    )
  })

  it('lists the sources and what each takes', () => {
    expect(tool.description).toContain(
      '- revenue (stat, or chart by day / status): money from paid orders',
    )
    expect(tool.description).toContain('- order (card, id = the order number)')
    expect(tool.description.length).toBeLessThan(2_000)
  })

  it('leaves out what this person may not see, as it is now', () => {
    let allowed = false
    const own = createUiTool({
      sources: { revenue: { ...revenue, allowed: () => allowed } },
    })
    expect(own.description).not.toContain('revenue')
    expect(JSON.stringify(own.parameters)).not.toContain('revenue')
    allowed = true
    expect(own.description).toContain('revenue')
    expect(JSON.stringify(own.parameters)).toContain('revenue')
  })
})

describe('run', () => {
  it('loads the blocks, shows each as it comes, and answers in one line per block', async () => {
    const views: UiViewState[] = []
    const result = await tool.run(
      {
        title: 'فروش',
        range: 'today',
        blocks: [
          { kind: 'stat', source: 'revenue', compare: true },
          { kind: 'chart', source: 'revenue', by: 'day' },
          { kind: 'list', source: 'waiting' },
          { kind: 'card', source: 'order', id: 'A-1' },
          { kind: 'steps', text: 'بسته را آماده کنید | با جعبه\nتحویل دهید' },
        ],
        actions: ['support'],
      },
      { onChange: (view) => views.push(view) },
    )
    expect(views[0]!.blocks.map((block) => block.status)).toEqual([
      'loading',
      'loading',
      'loading',
      'loading',
      'ready',
    ])
    expect(
      views.at(-1)!.blocks.every((block) => block.status === 'ready'),
    ).toBe(true)
    expect(views.at(-1)!.blocks[4]!.lines).toEqual([
      ['بسته را آماده کنید', 'با جعبه'],
      ['تحویل دهید'],
    ])
    expect(views.at(-1)!.actions).toEqual(['support'])
    expect(result).toEqual({
      shown: 5,
      summary: [
        'درآمد: ۱٬۲۵۰٬۰۰۰ تومان (before: ۱٬۰۰۰٬۰۰۰ تومان)',
        'درآمد: ۱٬۲۵۰٬۰۰۰ تومان (before: ۱٬۰۰۰٬۰۰۰ تومان)',
        'سفارش‌های در انتظار: shown',
        'سفارش: status: در راه',
        'steps: shown',
      ].join('\n'),
    })
  })

  it('never tells the model what a source keeps', async () => {
    const result = await tool.run({
      blocks: [
        { kind: 'card', source: 'order', id: 'A-1' },
        { kind: 'list', source: 'waiting' },
      ],
    })
    expect(JSON.stringify(result)).not.toMatch(/0912|A-1|12/)
  })

  it('says what would have worked, and still shows the rest', async () => {
    const result = await tool.run({
      blocks: [
        { kind: 'stat', source: 'profit' },
        { kind: 'pie', source: 'revenue' },
        { kind: 'card', source: 'order' },
        { kind: 'table', text: 'شهر | زمان' },
        null,
        { kind: 'note', text: 'فردا تعطیل است' },
      ],
      actions: ['delete_all'],
    })
    expect(result.shown).toBe(1)
    expect(result.problems).toEqual([
      'block 1: no such source for a stat. Sources: revenue',
      'block 2: unknown kind. Kinds: stat, chart, list, card, steps, facts, table, note',
      'block 3: order needs `id`: the order number. Ask the person for it',
      'block 4: the first line of a table is its headings: add rows',
      'block 5: unknown kind. Kinds: stat, chart, list, card, steps, facts, table, note',
      'unknown action. Actions: support',
    ])
  })

  it.each([undefined, null, 'x', {}, { blocks: 'x' }, { blocks: [] }])(
    'survives %j',
    async (args) => {
      await expect(tool.run(args)).resolves.toMatchObject({ shown: 0 })
    },
  )

  it('keeps a failed, an empty and a forbidden source to itself', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const load = vi.fn<typeof revenue.load>()
    const own = createUiTool({
      sources: {
        broken: {
          ...revenue,
          load: async () => Promise.reject(new Error('secret')),
        },
        none: { ...waiting, load: async () => ({ rows: [] }) },
        denied: { ...revenue, allowed: () => false, load },
        ok: revenue,
      },
    })
    const result = await own.run({
      blocks: [
        { kind: 'stat', source: 'broken' },
        { kind: 'list', source: 'none' },
        { kind: 'stat', source: 'denied' },
        { kind: 'stat', source: 'ok' },
      ],
    })
    expect(result.shown).toBe(1)
    expect(result.summary).toMatch(
      /did not load\n.*nothing found\n.*no access\n.*1,250,000/,
    )
    expect(JSON.stringify(result)).not.toContain('secret')
    expect(load).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledOnce()
  })

  it('answers in time and lets a slow block finish on the page', async () => {
    let finish!: (data: { value: number }) => void
    const own = createUiTool({
      sources: {
        slow: {
          ...revenue,
          load: () =>
            new Promise<{ value: number }>((resolve) => {
              finish = resolve
            }),
        },
      },
    })
    let view: UiViewState | undefined
    const result = await own.run(
      { blocks: [{ kind: 'stat', source: 'slow' }] },
      { onChange: (next) => (view = next), timeoutMs: 5 },
    )
    expect(result.summary).toContain('still loading')
    finish({ value: 3 })
    await vi.waitFor(() => expect(view!.blocks[0]!.status).toBe('ready'))
  })

  it('asks a source once for the same thing', async () => {
    const load = vi.fn<typeof revenue.load>(revenue.load)
    const own = createUiTool({ sources: { revenue: { ...revenue, load } } })
    const stat = { kind: 'stat', source: 'revenue' }
    await own.run({ blocks: [stat, stat] })
    expect(load).toHaveBeenCalledOnce()
  })
})

describe('resolveRange', () => {
  // 6 Dey 1405, half past midnight in Tehran and still the day before in London.
  const now = new Date('2026-12-26T21:00:00Z')

  it.each([
    ['fa-IR', 'today', '2026-12-27', '2026-12-27'],
    ['fa-IR', 'thisMonth', '2026-12-22', '2026-12-27'],
    ['fa-IR', 'lastMonth', '2026-11-22', '2026-12-21'],
    ['en-US', 'thisMonth', '2026-12-01', '2026-12-27'],
    ['en-US', 'lastMonth', '2026-11-01', '2026-11-30'],
    ['en-US', 'yesterday', '2026-12-26', '2026-12-26'],
    ['en-US', 'last7Days', '2026-12-21', '2026-12-27'],
  ] as const)('%s %s', (dateLocale, name, from, to) => {
    expect(
      resolveRange(name, { dateLocale, timeZone: 'Asia/Tehran', now }),
    ).toEqual({ name, from, to })
  })

  it('takes the day of the time zone', () => {
    expect(
      resolveRange('today', {
        dateLocale: 'en-US',
        timeZone: 'Europe/London',
        now,
      }).from,
    ).toBe('2026-12-26')
  })
})
