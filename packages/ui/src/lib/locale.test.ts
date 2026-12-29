import { describe, expect, it } from 'vitest'

import {
  createFormatters,
  localeDirection,
  normalizeSearchText,
  resolveLocale,
  toLatinDigits,
} from './locale'

describe('localeDirection', () => {
  it.each([
    ['fa', 'rtl'],
    ['ar-EG', 'rtl'],
    ['he', 'rtl'],
    ['pa-PK', 'rtl'],
    ['az-Arab', 'rtl'],
    ['en-US', 'ltr'],
    ['pa-IN', 'ltr'],
    ['ja', 'ltr'],
  ])('%s is %s', (locale, direction) => {
    expect(localeDirection(locale)).toBe(direction)
  })
})

describe('resolveLocale', () => {
  it('keeps calendars a picker can show, and turns the rest Gregorian', () => {
    expect(resolveLocale('fa-IR').calendar).toBe('persian')
    expect(resolveLocale('th-TH').calendar).toBe('buddhist')
    expect(resolveLocale('ar-SA-u-ca-islamic-umalqura').calendar).toBe(
      'gregory',
    )
  })
})

describe('createFormatters', () => {
  it('writes in the language of the locale', () => {
    const de = createFormatters('de-DE', { currency: 'EUR' })
    expect(de.formatNumber(1250000)).toBe('1.250.000')
    expect(de.formatMoney(1250).replace(/\s/g, ' ')).toBe('1.250,00 €')
    expect(de.formatMoney(1250, { unit: 'Punkte' })).toBe('1.250 Punkte')
    // An amount's own currency wins over the app's, and over having none.
    expect(de.formatMoney(1250, { currency: 'USD' }).replace(/\s/g, ' ')).toBe(
      '1.250,00 $',
    )
    expect(
      createFormatters('en-US').formatMoney(1450, { currency: 'USD' }),
    ).toBe('$1,450.00')
    expect(de.formatDate('2026-12-01')).toBe('1. Dez. 2026')
    expect(de.formatRelative(0, 3 * 60 * 60 * 1000)).toBe('vor 3 Stunden')
  })

  it('has no unit without a currency, but toman in Persian', () => {
    expect(createFormatters('en-US').formatMoney(1250)).toBe('1,250')
    expect(createFormatters('fa-IR').formatMoney(1250)).toBe('۱٬۲۵۰ تومان')
  })

  it('keeps money with a custom unit in decimal notation when options contain a style', () => {
    const options = { unit: 'credits', style: 'percent' as const }
    expect(createFormatters('en-US').formatMoney(1, options)).toContain(
      '1 credits',
    )
  })

  it('forwards Intl.NumberFormatOptions (such as fraction digits) in formatMoney', () => {
    expect(
      createFormatters('en-US').formatMoney(0.0025, {
        currency: 'USD',
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      }),
    ).toBe('$0.0025')
    expect(
      createFormatters('fa-IR').formatMoney(0.0025, {
        currency: 'USD',
        minimumFractionDigits: 4,
        maximumFractionDigits: 4,
      }),
    ).toContain('۰٫۰۰۲۵')
    expect(
      createFormatters('en-US').formatMoney(1250, {
        currency: 'USD',
        trailingZeroDisplay: 'stripIfInteger',
      }),
    ).toBe('$1,250')
    expect(
      createFormatters('fa-IR').formatMoney(1250.5, {
        maximumFractionDigits: 1,
      }),
    ).toBe('۱٬۲۵۰٫۵ تومان')
  })

  it('writes the digits of the tag', () => {
    expect(createFormatters('ar-EG').formatDigits('13:30')).toBe('١٣:٣٠')
    expect(createFormatters('fa-IR-u-nu-latn').formatDate('2026-12-01')).toBe(
      '10 آذر 1405',
    )
  })

  it('isolates formatted percents so the sign stays on the same side next to Persian words', () => {
    const fa = createFormatters('fa-IR')
    const pct = fa.formatNumber(0.75, { style: 'percent' })
    expect(pct).toBe('\u2068۷۵٪\u2069')
    expect(`نرخ ${pct} است`).toContain('\u2068۷۵٪\u2069')
    const en = createFormatters('en-US')
    expect(en.formatNumber(0.75, { style: 'percent' })).toBe('\u206875%\u2069')
  })

  it('returns an empty string for invalid dates without throwing', () => {
    for (const locale of ['en-US', 'fa-IR']) {
      const fmt = createFormatters(locale)
      for (const invalid of [
        new Date(Number.NaN),
        'invalid',
        Number.NaN,
        Number.POSITIVE_INFINITY,
      ]) {
        expect(fmt.formatDate(invalid)).toBe('')
        expect(fmt.formatRelative(invalid)).toBe('')
      }
      expect(fmt.formatRelative(0, Number.NaN)).toBe('')
      expect(fmt.formatRelative(0, new Date('invalid'))).toBe('')
    }
  })
})

describe('toLatinDigits', () => {
  it('reads every script people type digits in', () => {
    expect(toLatinDigits('۱۲ ٣٤ ५६ ৭৮ ๙ ０')).toBe('12 34 56 78 9 0')
  })
})

describe('normalizeSearchText', () => {
  it.each([
    ['علي', 'علی', undefined],
    ['كريم', 'کریم', undefined],
    ['سفارش ۱۲۳', 'سفارش 123', undefined],
    ['سفارش ١٢٣', 'سفارش ۱۲۳', undefined],
    ['می‌شود', 'می شود', undefined],
    ['خانهٔ ما', 'خانه ما', undefined],
    ['عَلِيّ', 'علی', undefined],
    ['كـتاب', 'کتاب', undefined],
    ['Ali Reza', 'ali   reza', undefined],
    ['أحمد', 'احمد', 'ar-EG'],
    ['إبراهيم', 'ابراهیم', 'ar-EG'],
    ['مدرسة', 'مدرسه', 'ar-EG'],
    ['مؤمن', 'مومن', 'ar-EG'],
    ['مسؤول', 'مسوول', 'ar-EG'],
    ['رئيس', 'رییس', 'ar-EG'],
  ])('matches %s and %s (locale: %s)', (a, b, locale) => {
    expect(normalizeSearchText(a, locale)).toBe(normalizeSearchText(b, locale))
  })

  it('keeps Persian آ distinct from ا unless Arabic locale is passed', () => {
    expect(normalizeSearchText('آباد', 'fa-IR')).not.toBe(
      normalizeSearchText('اباد', 'fa-IR'),
    )
    expect(normalizeSearchText('آباد', 'ar-EG')).toBe(
      normalizeSearchText('اباد', 'ar-EG'),
    )
  })
})
