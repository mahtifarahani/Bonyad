import { describe, expect, it } from 'vitest'

import { knowledge } from './knowledge.js'
import { findComponents, normalize } from './search.js'

const top = (need: string) =>
  findComponents(knowledge().components, need, 3).map((m) => m.component.name)

describe('ui_find_component search', () => {
  it('normalizes Arabic letters and ZWNJ', () => {
    expect(normalize('كد تأييد')).toBe('کد تأیید')
    expect(normalize('صفحه‌بندی')).toBe('صفحه بندی')
  })

  it.each([
    ['pick a delivery date', 'date-picker'],
    ['تاریخ تحویل', 'date-picker'],
    ['date range filter from to', 'date-range-picker'],
    ['price in toman', 'money-input'],
    ['مبلغ سفارش', 'money-input'],
    ['quantity with persian digits', 'number-input'],
    ['searchable dropdown', 'combobox'],
    ['confirm before delete', 'alert-dialog'],
    ['toast notification after save', 'sonner'],
    ['upload attachment', 'file-dropzone'],
    ['دکمه', 'button'],
    ['کد تأیید پیامکی', 'input-otp'],
    ['status label chip', 'badge'],
    ['empty state when no results', 'empty'],
    ['show password toggle', 'password-input'],
    ['side navigation menu', 'sidebar'],
  ])('%s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })
})
