import { describe, expect, it } from 'vitest'

import {
  formatDate,
  formatMoney,
  formatNumber,
  formatRelative,
  isISODate,
  numberToWords,
  parseISODate,
  parseJalaliDate,
  toISODate,
  toLatinDigits,
  toPersianDigits,
} from './persian'

describe('digits', () => {
  it('converts Persian and Arabic digits to Latin, keeping other text', () => {
    expect(toLatinDigits('۰۹۱۲-٣٤٥ abc')).toBe('0912-345 abc')
  })

  it('converts Latin digits to Persian', () => {
    expect(toPersianDigits('ORD-1405')).toBe('ORD-۱۴۰۵')
    expect(toPersianDigits(42)).toBe('۴۲')
  })
})

describe('numbers and money', () => {
  it('formats with Persian digits and separators', () => {
    expect(formatNumber(1250000)).toBe('۱٬۲۵۰٬۰۰۰')
    expect(formatNumber(2.5, { maximumFractionDigits: 1 })).toBe('۲٫۵')
  })

  it('adds the unit, toman by default', () => {
    expect(formatMoney(1250000)).toBe('۱٬۲۵۰٬۰۰۰ تومان')
    expect(formatMoney(5000, { unit: 'ریال' })).toBe('۵٬۰۰۰ ریال')
  })
})

describe('numberToWords', () => {
  it.each([
    [0, 'صفر'],
    [7, 'هفت'],
    [14, 'چهارده'],
    [20, 'بیست'],
    [121, 'صد و بیست و یک'],
    [1000, 'هزار'],
    [1005, 'هزار و پنج'],
    [21000, 'بیست و یک هزار'],
    [1250000, 'یک میلیون و دویست و پنجاه هزار'],
    [3_000_000_010, 'سه میلیارد و ده'],
    [-300, 'منفی سیصد'],
    [2.9, 'دو'],
  ])('writes %d as %s', (value, words) => {
    expect(numberToWords(value)).toBe(words)
  })

  it('refuses what is not a safe whole number', () => {
    expect(() => numberToWords(Number.NaN)).toThrow(RangeError)
    expect(() => numberToWords(1e18)).toThrow(RangeError)
  })
})

describe('dates', () => {
  it('formats in the Jalali calendar, reading ISO dates as local days', () => {
    expect(formatDate('2026-12-01')).toBe('۱۰ آذر ۱۴۰۵')
    expect(formatDate(new Date(2026, 2, 21))).toBe('۱ فروردین ۱۴۰۵')
  })

  it('puts the weekday first and the year last, with and without a time', () => {
    const at = new Date(2026, 11, 22, 13, 5)
    const long = { day: 'numeric', month: 'long', year: 'numeric' } as const
    const time = { hour: '2-digit', minute: '2-digit' } as const
    expect(formatDate(at, { weekday: 'long', ...long })).toBe(
      'سه‌شنبه ۱ دی ۱۴۰۵',
    )
    expect(formatDate(at, { dateStyle: 'full' })).toBe('سه‌شنبه ۱ دی ۱۴۰۵')
    expect(formatDate(at, { weekday: 'long', ...long, ...time })).toBe(
      'سه‌شنبه ۱ دی ۱۴۰۵ ساعت ۱۳:۰۵',
    )
    expect(formatDate(at, { dateStyle: 'full', timeStyle: 'short' })).toBe(
      'سه‌شنبه ۱ دی ۱۴۰۵ ساعت ۱۳:۰۵',
    )
    expect(formatDate(at, { ...long, ...time })).toBe('۱ دی ۱۴۰۵ ساعت ۱۳:۰۵')
    expect(formatDate(at, { month: 'long', year: 'numeric' })).toBe('دی ۱۴۰۵')
    expect(
      formatDate(at, { weekday: 'long', day: 'numeric', month: 'long' }),
    ).toBe('سه‌شنبه ۱ دی')
    // Numeric dates and times keep Intl's order, with a Persian comma.
    expect(formatDate(at, { dateStyle: 'short', timeStyle: 'short' })).toBe(
      '۱۴۰۵/۱۰/۱، ۱۳:۰۵',
    )
    expect(formatDate(at, { timeStyle: 'short' })).toBe('۱۳:۰۵')
  })

  it('parses Jalali dates typed with any digits and separators', () => {
    expect(parseJalaliDate('۱۴۰۵/۰۹/۱۰')).toEqual(new Date(2026, 11, 1))
    expect(parseJalaliDate('1405-9-10')).toEqual(new Date(2026, 11, 1))
    expect(parseJalaliDate('1405/12/30')).toBeNull() // 1405 is not a leap year
    expect(parseJalaliDate('1405/13/01')).toBeNull()
    expect(parseJalaliDate('دیروز')).toBeNull()
  })

  it('round-trips ISO dates without a time-zone shift', () => {
    expect(toISODate(new Date(2026, 11, 1, 23, 59))).toBe('2026-12-01')
    expect(parseISODate('2026-12-01')).toEqual(new Date(2026, 11, 1))
    expect(isISODate('2026-12-01')).toBe(true)
    expect(isISODate('2026-12-01T10:00:00Z')).toBe(false)
  })

  it('formats relative time in Persian', () => {
    const now = new Date(2026, 11, 1, 12).getTime()
    expect(formatRelative(now - 10_000, now)).toBe('اکنون')
    expect(formatRelative(now - 3 * 60 * 60 * 1000, now)).toBe('۳ ساعت پیش')
    expect(formatRelative(now + 2 * 24 * 60 * 60 * 1000, now)).toBe('پس‌فردا')
  })
})
