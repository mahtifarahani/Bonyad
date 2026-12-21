import { describe, expect, it } from 'vitest'

import { knowledge } from './knowledge.js'
import {
  findComponents,
  findTargets,
  levenshtein,
  normalize,
  stem,
} from './search.js'

const k = knowledge()
const top = (need: string) =>
  findComponents(k.components, need, 3).map((m) => m.component.name)
const topTargets = (need: string) =>
  findTargets(k, need, 3).map((m) => m.target.name)

describe('ui_find_component search', () => {
  it('normalizes Arabic letters and ZWNJ', () => {
    expect(normalize('كد تأييد')).toBe('کد تأیید')
    expect(normalize('صفحه‌بندی')).toBe('صفحه بندی')
  })

  it('stems English and Persian plurals', () => {
    expect(stem('buttons')).toBe('button')
    expect(stem('boxes')).toBe('box')
    expect(stem('entries')).toBe('entry')
    expect(stem('modals')).toBe('modal')
    expect(stem('pickers')).toBe('picker')
    expect(stem('inputs')).toBe('input')
    expect(stem('progress')).toBe('progress')
    expect(stem('status')).toBe('status')
    expect(stem('دکمهها')).toBe('دکمه')
    expect(stem('تاریخهای')).toBe('تاریخ')
  })

  it('computes Damerau-Levenshtein distance', () => {
    expect(levenshtein('button', 'buton')).toBe(1)
    expect(levenshtein('dialog', 'dialgo')).toBe(1)
    expect(levenshtein('datepicker', 'datepickr')).toBe(1)
    expect(levenshtein('combobox', 'combobx')).toBe(1)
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
    ['mobile bottom navigation bar', 'bottom-navigation'],
    ['نوار پایین موبایل', 'bottom-navigation'],
    ['منوی پایین', 'bottom-navigation'],
  ])('%s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })

  it.each([
    ['buttons', 'button'],
    ['modals', 'dialog'],
    ['checkboxes', 'checkbox'],
    ['inputs', 'input'],
    ['دکمه‌ها', 'button'],
    ['دکمهها', 'button'],
    ['تاریخ‌ها', 'date-picker'],
    ['تاریخهای تحویل', 'date-picker'],
  ])('plural: %s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })

  it.each([
    ['datepicker', 'date-picker'],
    ['numberinput', 'number-input'],
    ['alertdialog', 'alert-dialog'],
    ['moneyinput', 'money-input'],
    ['daterangepicker', 'date-range-picker'],
  ])('compound: %s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })

  it.each([
    ['datepickr', 'date-picker'],
    ['buton', 'button'],
    ['dialgo', 'dialog'],
    ['combobx', 'combobox'],
  ])('typo: %s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })

  it.each([
    ['formatMoney', 'persian'],
    ['formatDate', 'persian'],
    ['formatNumber', 'persian'],
    ['toPersianDigits', 'persian'],
    ['dark mode', 'theme'],
    ['rebrand', 'theme'],
    ['css tokens', 'theme'],
    ['colors', 'theme'],
    ['تم', 'theme'],
    ['رنگ', 'theme'],
    ['مبلغ سفارش', 'money-input'],
    ['price in toman', 'money-input'],
  ])('target (components + helpers): %s → %s', (need, expected) => {
    expect(topTargets(need)[0]).toBe(expected)
  })
})
