import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import {
  dateRange,
  formatDateRange,
  getTableSearchDef,
  parseDateRange,
  tableSearch,
  tableSearchMiddlewares,
} from './tableSearch'

const STATUSES = ['pending', 'paid'] as const
const schema = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .enum(STATUSES)
      .optional()
      .meta({
        label: 'وضعیت',
        options: { pending: 'در انتظار', paid: 'پرداخت‌شده' },
      }),
    tags: z.array(z.enum(STATUSES)).optional().meta({ label: 'برچسب' }),
    active: z.boolean().optional(),
    min: z.number().optional().meta({ label: 'حداقل' }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['createdAt', 'total'],
  defaultSort: '-createdAt',
  pageSize: 20,
})

describe('tableSearch', () => {
  it('fills defaults for an empty URL', () => {
    expect(schema.parse({})).toEqual({
      page: 1,
      pageSize: 20,
      sort: '-createdAt',
    })
  })

  it('keeps valid values and drops invalid ones instead of failing', () => {
    expect(
      schema.parse({
        q: 'علی',
        status: 'paid',
        page: '3',
        pageSize: 50,
        sort: 'total',
        createdAt: '2026-01-01~2026-01-31',
      }),
    ).toMatchObject({
      q: 'علی',
      status: 'paid',
      page: 3,
      pageSize: 50,
      sort: 'total',
    })
    expect(
      schema.parse({
        status: 'lost',
        page: -2,
        pageSize: 7,
        sort: 'customer',
        createdAt: 'x',
      }),
    ).toEqual({ page: 1, pageSize: 20, sort: '-createdAt' })
  })

  it('reads numbers the router parsed back as strings for text filters', () => {
    expect(schema.parse({ q: 1234 }).q).toBe('1234')
  })

  it('describes each filter for the filter bar, from its schema and meta', () => {
    const def = getTableSearchDef(schema)
    expect(
      def.filters.map(({ key, kind, label }) => [key, kind, label]),
    ).toEqual([
      ['q', 'text', 'جستجو'],
      ['status', 'select', 'وضعیت'],
      ['tags', 'multiSelect', 'برچسب'],
      ['active', 'boolean', 'active'],
      ['min', 'number', 'حداقل'],
      ['createdAt', 'dateRange', 'تاریخ ثبت'],
    ])
    expect(def.filters[1].options).toEqual({
      pending: 'در انتظار',
      paid: 'پرداخت‌شده',
    })
    expect(def.filters[2].options).toEqual({ pending: 'pending', paid: 'paid' })
    expect(def).toMatchObject({
      pagination: 'offset',
      sort: ['createdAt', 'total'],
    })
  })

  it('uses `cursor` instead of `page` for cursor lists', () => {
    const cursorSchema = tableSearch({ pagination: 'cursor' })
    expect(cursorSchema.parse({ cursor: 'abc', page: 4 })).toEqual({
      cursor: 'abc',
      pageSize: 20,
    })
  })

  it('reads a dateRange value', () => {
    expect(parseDateRange('2026-01-01~2026-01-31')).toEqual({
      from: '2026-01-01',
      to: '2026-01-31',
    })
    expect(parseDateRange('2026-01-01~')).toEqual({
      from: '2026-01-01',
      to: undefined,
    })
    expect(parseDateRange('2026-01-01~')).not.toHaveProperty('to', '')
    expect(parseDateRange(undefined)).toBeUndefined()
  })

  it('rejects impossible calendar dates and reversed ranges', () => {
    for (const bad of [
      '2026-99-99~',
      '2026-02-30~',
      '2026-13-01~',
      '2026-00-10~',
      '2026-01-00~',
      '2026-04-31~',
      '2025-02-29~',
      '2026-01-01~2026-02-30',
      '2026-01-31~2026-01-01',
      '2026-1-1~',
      '2026-01-01',
      '~2026-01-01',
      '',
    ])
      expect([bad, parseDateRange(bad)]).toEqual([bad, undefined])

    expect(parseDateRange('2024-02-29~')).toEqual({ from: '2024-02-29' })
    expect(parseDateRange('2000-02-29~2000-03-01')).toEqual({
      from: '2000-02-29',
      to: '2000-03-01',
    })
    expect(parseDateRange('2026-12-31~2026-12-31')).toEqual({
      from: '2026-12-31',
      to: '2026-12-31',
    })
  })

  it('drops a range longer than maxDays, and tells the filter bar the limit', () => {
    const schema = tableSearch({
      filters: {
        createdAt: dateRange({ maxDays: 31 }).optional().meta({ label: 'ثبت' }),
      },
    })
    const read = (createdAt: string) => schema.parse({ createdAt }).createdAt
    expect(read('2026-01-01~2026-01-31')).toBe('2026-01-01~2026-01-31')
    expect(read('2026-01-01~')).toBe('2026-01-01~')
    expect(read('2026-01-01~2026-02-01')).toBeUndefined()
    expect(getTableSearchDef(schema).filters[0]).toMatchObject({
      kind: 'dateRange',
      maxDays: 31,
    })
  })

  it('drops an impossible dateRange from the URL instead of passing it on', () => {
    expect(schema.parse({ createdAt: '2026-99-99~' }).createdAt).toBeUndefined()
    expect(
      schema.parse({ createdAt: '2026-02-01~2026-01-01' }).createdAt,
    ).toBeUndefined()
    expect(schema.parse({ createdAt: '2026-02-01~' }).createdAt).toBe(
      '2026-02-01~',
    )
  })

  it('writes a range back as one URL value', () => {
    expect(formatDateRange({ from: '2026-01-01', to: '2026-01-31' })).toBe(
      '2026-01-01~2026-01-31',
    )
    expect(formatDateRange({ from: '2026-01-01' })).toBe('2026-01-01~')
    expect(formatDateRange(null)).toBeUndefined()
  })

  it('recognises dateRange() however it is wrapped, with its meta', () => {
    const wrapped = tableSearch({
      filters: {
        plain: dateRange(),
        meta: dateRange().meta({ label: 'ثبت' }),
        optional: dateRange().optional(),
        optionalMeta: dateRange().optional().meta({ label: 'ارسال' }),
        metaOptional: dateRange().meta({ label: 'تحویل' }).optional(),
        described: dateRange()
          .describe('بازه')
          .nullable()
          .optional()
          .meta({ placeholder: 'از … تا …' }),
      },
    })
    expect(
      getTableSearchDef(wrapped).filters.map(({ key, kind, label }) => [
        key,
        kind,
        label,
      ]),
    ).toEqual([
      ['plain', 'dateRange', 'plain'],
      ['meta', 'dateRange', 'ثبت'],
      ['optional', 'dateRange', 'optional'],
      ['optionalMeta', 'dateRange', 'ارسال'],
      ['metaOptional', 'dateRange', 'تحویل'],
      ['described', 'dateRange', 'described'],
    ])
    expect(getTableSearchDef(wrapped).filters[5].placeholder).toBe('از … تا …')
    expect(wrapped.parse({ meta: '2026-01-01~' }).meta).toBe('2026-01-01~')
    expect(wrapped.parse({ meta: '2026-01-41~' }).meta).toBeUndefined()
  })

  it('recognises a dateRange() rebuilt from a copy of its def', () => {
    // e.g. a second copy of Ravand in the bundle: the def is new, the check is the same.
    const copy = new z.ZodString({ ...dateRange().def })
    const def = getTableSearchDef(tableSearch({ filters: { at: copy } }))
    expect(def.filters[0].kind).toBe('dateRange')
  })

  it('keeps a plain string with its own regex a text filter', () => {
    const other = tableSearch({
      filters: { code: z.string().regex(/^\d+$/).optional() },
    })
    expect(getTableSearchDef(other).filters[0].kind).toBe('text')
  })

  it('keeps the list settings on a schema derived with .extend()', () => {
    const extended = schema.extend({ tab: z.string().optional() })
    const def = getTableSearchDef(extended)
    expect(def).toMatchObject({
      pagination: 'offset',
      sort: ['createdAt', 'total'],
      defaultSort: '-createdAt',
      pageSize: 20,
    })
    // The filters stay the list's; a key added with .extend() is a plain search param.
    expect(def.filters.map(({ key }) => key)).toEqual(
      getTableSearchDef(schema).filters.map(({ key }) => key),
    )
    expect(extended.parse({ tab: 'x', status: 'lost' })).toEqual({
      tab: 'x',
      page: 1,
      pageSize: 20,
      sort: '-createdAt',
    })
    expect(tableSearchMiddlewares(extended)).toHaveLength(1)
    // A filter removed with .omit() leaves the filter bar too.
    expect(
      getTableSearchDef(schema.omit({ q: true })).filters.map(({ key }) => key),
    ).not.toContain('q')
  })

  it('describes static string options, string arrays and hidden filters', () => {
    const dynamic = tableSearch({
      filters: {
        region: z
          .string()
          .optional()
          .meta({
            label: 'منطقه',
            options: { tehran: 'تهران', shiraz: 'شیراز' },
          }),
        assignees: z.array(z.string()).optional().meta({ label: 'مسئول' }),
        view: z.enum(['all', 'mine']).optional().meta({ hidden: true }),
      },
    })
    expect(getTableSearchDef(dynamic).filters).toEqual([
      {
        key: 'region',
        kind: 'select',
        label: 'منطقه',
        placeholder: undefined,
        options: { tehran: 'تهران', shiraz: 'شیراز' },
      },
      {
        key: 'assignees',
        kind: 'multiSelect',
        label: 'مسئول',
        placeholder: undefined,
      },
      {
        key: 'view',
        kind: 'select',
        label: 'view',
        placeholder: undefined,
        options: { all: 'all', mine: 'mine' },
        hidden: true,
      },
    ])
    expect(dynamic.parse({ assignees: [12, 34], view: 'mine' })).toMatchObject({
      assignees: ['12', '34'],
      view: 'mine',
    })
  })

  it('coerces a single plain value into a one-item array for enum and string array filters', () => {
    const multi = tableSearch({
      filters: {
        status: z.array(z.enum(STATUSES)).optional(),
        assignee: z.array(z.string()).optional(),
      },
    })
    expect(multi.parse({ status: 'paid', assignee: 42 })).toMatchObject({
      status: ['paid'],
      assignee: ['42'],
    })
    expect(
      multi.parse({ status: ['pending', 'paid'], assignee: ['a', 7] }),
    ).toMatchObject({
      status: ['pending', 'paid'],
      assignee: ['a', '7'],
    })
    // Empty string or invalid enum value is dropped instead of becoming [''] or throwing.
    expect(multi.parse({ status: 'invalid', assignee: '' })).toEqual({
      page: 1,
      pageSize: 20,
      sort: undefined,
    })
  })

  it('still refuses a schema tableSearch() did not make', () => {
    expect(() => getTableSearchDef(z.object({ q: z.string() }))).toThrow(
      /tableSearch/,
    )
    expect(() =>
      getTableSearchDef(schema.extend({ pageSize: z.number() })),
    ).toThrow(/tableSearch/)
  })
})
