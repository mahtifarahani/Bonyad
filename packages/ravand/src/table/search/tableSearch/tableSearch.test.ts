import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import {
  dateRange,
  getTableSearchDef,
  parseDateRange,
  tableSearch,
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
    expect(parseDateRange(undefined)).toBeUndefined()
  })
})
