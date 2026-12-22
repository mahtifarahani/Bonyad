import { describe, expect, it } from 'vitest'

import { columnLabel } from './columnLabel'

describe('columnLabel', () => {
  it('prefers meta.label, then a string header, then the column id', () => {
    expect(
      columnLabel({
        id: 'totalPrice',
        columnDef: { header: 'مبلغ', meta: { label: 'مبلغ کل' } },
      }),
    ).toBe('مبلغ کل')
    expect(
      columnLabel({
        id: 'checkIn',
        columnDef: { header: 'تاریخ ورود' },
      }),
    ).toBe('تاریخ ورود')
    expect(
      columnLabel({
        id: 'guestName',
        columnDef: { header: () => 'نام مهمان' },
      }),
    ).toBe('guestName')
    expect(
      columnLabel({
        id: 'guestName',
        columnDef: { header: () => 'نام مهمان', meta: { label: 'نام مهمان' } },
      }),
    ).toBe('نام مهمان')
  })
})
