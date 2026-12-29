import { describe, expect, it } from 'vitest'

import { CONCEPTS } from './concepts.js'
import { knowledge } from './knowledge.js'
import { findComponents, findMissing, findTargets } from './search.js'

const k = knowledge()
const top = (need: string) =>
  findComponents(k.components, need, 3).map((m) => m.component.name)
const topTargets = (need: string) =>
  findTargets(k, need, 3).map((m) => m.target.name)

describe('ui_find_component search', () => {
  it.each([
    ['pick a delivery date', 'date-picker'],
    ['تاریخ تحویل', 'date-picker'],
    ['birth date', 'date-picker'],
    ['date of birth', 'date-picker'],
    ['تاریخ تولد', 'date-picker'],
    ['date range filter from to', 'date-range-picker'],
    ['price in toman', 'money-input'],
    ['مبلغ سفارش', 'money-input'],
    ['quantity with persian digits', 'number-input'],
    ['quantity stepper', 'number-stepper'],
    ['plus minus counter', 'number-stepper'],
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
    ['activity timeline of an order', 'timeline'],
    ['multi step wizard', 'stepper'],
    ['مراحل ثبت سفارش', 'stepper'],
    ['type a date', 'date-input'],
    ['time picker', 'time-input'],
    ['انتخاب ساعت', 'time-input'],
    ['ساعت شروع', 'time-input'],
    ['color picker', 'color-picker'],
    ['رنگ برند', 'color-picker'],
    ['crop a product photo', 'image-cropper'],
    ['برش عکس', 'image-cropper'],
  ])('%s → %s', (need, expected) => {
    expect(top(need)[0]).toBe(expected)
  })

  it('finds number-stepper for Persian quantity queries', () => {
    expect(top('تعداد')).toContain('number-stepper')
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
    ['LocaleProvider', 'locale'],
    ['useLocale', 'locale'],
    ['translation', 'locale'],
    ['ترجمه', 'locale'],
    ['createFormatters', 'lib-locale'],
    ['localeDirection', 'lib-locale'],
    ['dark mode', 'theme'],
    ['success color', 'theme'],
    ['رنگ وضعیت', 'theme'],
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

  it.each([
    ['kanban board', 'card, badge, scroll-area'],
    ['برد کانبان', 'card, badge, scroll-area'],
    ['rich text editor', 'textarea, toggle-group'],
    ['ویرایشگر متن', 'textarea, toggle-group'],
    ['date and time picker', 'date-picker, time-input'],
    ['انتخاب تاریخ و ساعت', 'date-picker, time-input'],
    ['map', 'aspect-ratio'],
    ['نقشه', 'aspect-ratio'],
    ['heatmap', 'chart, table'],
    ['copy button', 'button, input-group, sonner'],
    ['دکمه کپی', 'button, input-group, sonner'],
    ['notification bell', 'button, badge, popover'],
    ['زنگوله اعلان', 'button, badge, popover'],
    ['chat messages', 'item, avatar, textarea'],
    ['gantt chart', 'table, scroll-area'],
    ['file manager', 'table, item, file-dropzone'],
    ['drag and drop list', 'item, table'],
    ['filter bar', 'input-group, select, date-range-picker'],
    ['language switcher', 'dropdown-menu, select, locale, direction'],
    ['page header', 'breadcrumb, button'],
    ['qr code', ''],
  ])('no component: %s → build from %s', (need, blocks) => {
    expect(topTargets(need)).toEqual([])
    expect(
      findMissing(k, need)
        ?.buildingBlocks.map((block) => block.name)
        .join(', '),
    ).toBe(blocks)
  })

  it.each([
    ['tree view nested departments', 'tree'],
    ['درخت سازمانی', 'tree'],
    ['org chart', 'tree'],
    ['permission tree with checkboxes', 'tree'],
    ['editor toolbar', 'toolbar'],
    ['نوار ابزار', 'toolbar'],
    ['onboarding tour', 'tour'],
    ['تور راهنما', 'tour'],
    ['form wizard', 'stepper'],
    ['request trace', 'waterfall'],
    ['ردیابی درخواست', 'waterfall'],
    ['always open list of options', 'listbox'],
    ['avatar upload', 'file-dropzone'],
    ['آپلود عکس پروفایل', 'file-dropzone'],
    ['search box', 'input-group'],
    ['جستجو', 'input-group'],
    ['multi select with chips', 'combobox'],
    ['tags input', 'token-input'],
    ['ورودی برچسب', 'token-input'],
    ['email recipients', 'token-input'],
    ['mention a colleague', 'trigger-menu'],
    ['slash commands', 'trigger-menu'],
    ['autocomplete', 'autocomplete'],
    ['free text with suggestions', 'autocomplete'],
    ['user menu', 'dropdown-menu'],
    ['toggle dark mode', 'theme'],
    ['تقویم ماهانه', 'jalali-calendar'],
    ['side panel details', 'sheet'],
    ['پنل کناری', 'sheet'],
    ['حذف سفارش', 'alert-dialog'],
    ['settings page', 'field'],
    ['لیست سفارش‌ها', 'table'],
    ['toast notification', 'sonner'],
    ['date range picker', 'date-range-picker'],
    ['drag and drop upload', 'file-dropzone'],
  ])('admin need: %s → %s', (need, expected) => {
    expect(findMissing(k, need)).toBeUndefined()
    expect(topTargets(need)[0]).toBe(expected)
  })

  it.each([
    ['phone number field', 'input', 'type="tel"'],
    ['فیلد شماره تلفن مشتری', 'input', 'type="tel"'],
    ['شماره کارت', 'input', 'inputMode="numeric"'],
    ['IBAN input', 'input', 'dir="ltr"'],
    ['kpi card', 'card', 'CardTitle'],
    ['کارت عدد فروش امروز', 'card', 'CardTitle'],
  ])('no component of its own: %s → %s, with a note', (need, name, part) => {
    expect(findMissing(k, need)).toBeUndefined()
    const [first, ...others] = findTargets(k, need)
    expect(first).toMatchObject({
      target: { name },
      note: expect.stringContaining(part),
    })
    expect(others.some((match) => match.note)).toBe(false)
  })

  it('calls it a guess when only the description shares a word', () => {
    const matches = findTargets(k, 'order details')
    expect(matches.length).toBeGreaterThan(0)
    expect(matches.every((match) => match.weak)).toBe(true)
    expect(findTargets(k, 'zebra')).toEqual([])
  })

  // Loose wording in English, Persian and Finglish, as people and small models write it.
  it.each([
    ['user picture', 'avatar'],
    ['عکس کاربر', 'avatar'],
    ['aks karbar', 'avatar'],
    ['کلید روشن خاموش', 'switch'],
    ['roshan khamosh kardan', 'switch'],
    ['step by step form', 'stepper'],
    ['منوی سه نقطه', 'dropdown-menu'],
    ['menu se noghte', 'dropdown-menu'],
    ['پالت دستورات', 'command'],
    ['search everything with ctrl k', 'command'],
    ['مطمئنی میخوای پاک کنی', 'alert-dialog'],
    ['پنل از بغل باز بشه', 'sheet'],
    ['message at bottom that goes away', 'sonner'],
    ['yellow notice box', 'alert'],
    ['number of items with + and -', 'number-stepper'],
    ['az tarikh ta tarikh', 'date-range-picker'],
    ['switch between table and cards', 'segmented-control'],
    ['متن طولانی که بریده بشه', 'truncate'],
    ['import csv', 'file-dropzone'],
    ['چند تا گزینه رو تیک بزنه', 'checkbox'],
    ['یکی از این چند تا رو انتخاب کنه', 'radio-group'],
    ['keshoyi', 'select'],
    ['menu keshoyi', 'dropdown-menu'],
    ['kesho kenari', 'sheet'],
    ['دکمه قرمز حذف', 'button'],
    ['green confirm button', 'button'],
    ['second menu inside a settings page', 'tabs'],
    ['منوی دوم تنظیمات', 'tabs'],
    ['menu dovom tanzimat', 'tabs'],
  ])('loose wording: %s → %s', (need, expected) => {
    expect(findMissing(k, need)).toBeUndefined()
    expect(topTargets(need)[0]).toBe(expected)
  })

  it('finds every component by its own name, as it is and in words', () => {
    for (const { name } of k.components)
      for (const need of [name, name.replaceAll('-', ' ')])
        expect(topTargets(need)[0]).toBe(name)
  })

  it('flags a similar spelling as weak, and only when nothing else matches', () => {
    expect(findTargets(k, 'datepickr')[0]).toMatchObject({
      target: { name: 'date-picker' },
      weak: true,
    })
    expect(findTargets(k, 'button').some((match) => match.weak)).toBe(false)
  })

  it('still finds a component named next to a missing one', () => {
    expect(topTargets('kanban board in a dialog')).toEqual(['dialog'])
    expect(topTargets('map the status to a badge')).toEqual(['badge'])
  })

  it('names only components that exist in the concepts', () => {
    const names = [...k.components.map((c) => c.name), 'theme', 'lib-locale']
    for (const { targets } of CONCEPTS)
      for (const target of targets) expect(names).toContain(target)
  })

  it('puts the component a need names before a helper with the same words', () => {
    const first = (need: string) => findTargets(k, need, 1)[0]?.target.name
    expect(first('date picker ISO date')).toBe('date-picker')
    expect(first('time input with Persian digits')).toBe('time-input')
  })

  it('reads a typed sign as what it opens', () => {
    const first = (need: string) => findTargets(k, need, 1)[0]?.target.name
    expect(first('insert a saved text into a textarea by typing /')).toBe(
      'trigger-menu',
    )
    expect(first('list of people when someone types @')).toBe('trigger-menu')
  })

  it('has the one line for a file size, and still finds the upload with a limit', () => {
    const missing = findMissing(k, 'file size formatting')
    expect(missing?.note).toContain("unit: 'megabyte'")
    expect(findMissing(k, 'file upload size limit')).toBeUndefined()
  })
})
