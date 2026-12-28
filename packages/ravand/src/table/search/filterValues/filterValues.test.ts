import { describe, expect, it } from 'vitest'

import { enRavandStrings, faRavandStrings } from '../../../app'
import type { FilterDef } from '../tableSearch/tableSearch'
import { activeFilterChips, countActiveFilters } from './filterValues'

const filters: FilterDef[] = [
  { key: 'q', kind: 'text', label: 'جستجو' },
  {
    key: 'status',
    kind: 'multiSelect',
    label: 'وضعیت',
    options: { pending: 'در انتظار', paid: 'پرداخت‌شده' },
  },
  {
    key: 'level',
    kind: 'select',
    label: 'سطح',
    options: { error: 'خطا', info: 'اطلاع' },
  },
  { key: 'active', kind: 'boolean', label: 'فعال' },
  { key: 'minTotal', kind: 'number', label: 'حداقل مبلغ' },
  { key: 'createdAt', kind: 'dateRange', label: 'تاریخ ثبت' },
]

describe('filterValues', () => {
  it('formats active filters into chips with locale strings and individual removal payloads', () => {
    const chips = activeFilterChips(
      filters,
      {
        q: 'ORD-101',
        status: ['pending', 'paid'],
        level: 'error',
        active: true,
        minTotal: 250000,
        createdAt: '2026-12-01~2026-12-10',
      },
      faRavandStrings,
    )

    expect(chips).toHaveLength(7)
    expect(chips[0]).toMatchObject({
      key: 'q',
      valueText: 'ORD-101',
      removeValue: undefined,
      isText: true,
    })
    expect(chips[1]).toMatchObject({
      id: 'status:pending',
      valueText: 'در انتظار',
      removeValue: ['paid'],
    })
    expect(chips[2]).toMatchObject({
      id: 'status:paid',
      valueText: 'پرداخت‌شده',
      removeValue: ['pending'],
    })
    expect(chips[3]).toMatchObject({ key: 'level', valueText: 'خطا' })
    expect(chips[4]).toMatchObject({ key: 'active', valueText: 'بله' })
    expect(chips[5]).toMatchObject({ key: 'minTotal', valueText: '۲۵۰٬۰۰۰' })
    expect(chips[6]).toMatchObject({
      key: 'createdAt',
      valueText: expect.stringContaining(' تا '),
    })
  })

  it('formats English date ranges and single-bound ranges properly', () => {
    const chips = activeFilterChips(
      [
        { key: 'createdAt', kind: 'dateRange', label: 'Created' },
        { key: 'active', kind: 'boolean', label: 'Active' },
      ],
      { createdAt: '2026-12-01~', active: false },
      enRavandStrings,
    )

    expect(chips[0]?.valueText).toMatch(/^From /)
    expect(chips[1]?.valueText).toBe('No')
  })

  it('omits select and multiSelect chips while their options are empty (loading), and keeps unknown values once loaded', () => {
    expect(
      activeFilterChips(
        [
          { key: 'assignee', kind: 'select', label: 'مسئول', options: {} },
          {
            key: 'warehouses',
            kind: 'multiSelect',
            label: 'انبار',
            options: {},
          },
          { key: 'q', kind: 'text', label: 'جستجو' },
        ],
        { assignee: 'd1', warehouses: ['w1'], q: 'ORD' },
        faRavandStrings,
      ),
    ).toEqual([
      {
        id: 'q',
        key: 'q',
        label: 'جستجو',
        valueText: 'ORD',
        removeValue: undefined,
        isText: true,
      },
    ])

    // Once options are loaded, an unknown value still renders.
    expect(
      activeFilterChips(
        [
          {
            key: 'assignee',
            kind: 'select',
            label: 'مسئول',
            options: { d2: 'دکتر رضا' },
          },
        ],
        { assignee: 'd1' },
        faRavandStrings,
      ),
    ).toMatchObject([{ key: 'assignee', valueText: 'd1' }])
  })

  it('counts active filter keys ignoring empty values', () => {
    expect(
      countActiveFilters(filters, {
        q: '',
        status: [],
        level: 'error',
        active: false,
      }),
    ).toBe(2)
  })
})
