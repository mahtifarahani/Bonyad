/**
 * Formatting for any language, from a BCP 47 locale (`fa-IR`, `en-US`, `de-DE`, `ar-EG`).
 *
 * Digits, separators, month names and the calendar come from `Intl`. A locale can say which it
 * wants: `fa-IR-u-ca-gregory-nu-latn` is Persian text with Gregorian dates and Latin digits.
 * The language says nothing about the layout: the reading direction is `DirectionProvider`'s.
 * Values stay machine-friendly: numbers are `number`, dates are ISO strings (`yyyy-MM-dd`) or `Date`.
 */

/** A date the formatters read: an ISO date (`yyyy-MM-dd`, read as local), a `Date` or a timestamp. */
export type DateValue = Date | string | number

/** What `createFormatters` returns, and part of what `useLocale` does. */
export type Formatters = {
  /** A number with the locale's digits and separators: `1,250` / `1.250` / `۱٬۲۵۰`. */
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string
  /**
   * An amount with `unit` (a text after it), else in the `currency` (`1.250,00 €`), else in toman in
   * Persian, else the bare number. `currency` here is this amount's own, for a list that mixes them.
   * Accepts `Intl.NumberFormatOptions` (e.g. `minimumFractionDigits`, `maximumFractionDigits`,
   * `trailingZeroDisplay`) for sub-cent prices or whole-amount formatting.
   */
  formatMoney: (
    value: number,
    options?: Omit<Intl.NumberFormatOptions, 'style'> & {
      unit?: string
      currency?: string
    },
  ) => string
  /** A date in the locale's calendar: `Dec 1, 2026` / `1. Dez. 2026` / `۱۰ آذر ۱۴۰۵`. */
  formatDate: (value: DateValue, options?: Intl.DateTimeFormatOptions) => string
  /** The distance from `now`: `3 hours ago` / `vor 3 Stunden` / `۳ ساعت پیش`. */
  formatRelative: (value: DateValue, now?: Date | number) => string
  /** A text's Latin digits in the locale's digits (a time, a code): `13:30` / `۱۳:۳۰`. */
  formatDigits: (value: string | number) => string
}

const RTL_SCRIPTS = 'Adlm Arab Hebr Mand Nkoo Rohg Samr Syrc Thaa'.split(' ')

/**
 * The direction a language is written in. Use it to set `dir` when the user picks a language;
 * nothing in Bonyad changes the direction by itself.
 *
 * @example
 * localeDirection('ar-EG') // 'rtl'
 * localeDirection('de') // 'ltr'
 */
export function localeDirection(locale: string): 'ltr' | 'rtl' {
  const { script } = new Intl.Locale(locale).maximize()
  return script && RTL_SCRIPTS.includes(script) ? 'rtl' : 'ltr'
}

// Calendars whose months are the Gregorian ones: only the year differs.
const GREGORIAN_MONTHS = ['gregory', 'iso8601', 'buddhist', 'japanese', 'roc']

/**
 * What a locale means here: its language, digits (`nu`) and calendar (`ca`). Calendars the date
 * pickers can't show (Hijri, Hebrew, …) become Gregorian, so a picker and its text agree.
 *
 * @example
 * resolveLocale('fa-IR').calendar // 'persian'
 * resolveLocale('de-DE') // { language: 'de', calendar: 'gregory', numberingSystem: 'latn', … }
 */
export function resolveLocale(locale: string): {
  /** The locale with its calendar settled, for `Intl.DateTimeFormat`. */
  dateLocale: string
  language: string
  region: string | undefined
  calendar: string
  numberingSystem: string
} {
  const { calendar: own, numberingSystem } = new Intl.DateTimeFormat(
    locale,
  ).resolvedOptions()
  const calendar =
    own === 'persian' || GREGORIAN_MONTHS.includes(own) ? own : 'gregory'
  const { language, region } = new Intl.Locale(locale).maximize()
  return {
    dateLocale: new Intl.Locale(locale, { calendar }).toString(),
    language,
    region,
    calendar,
    numberingSystem,
  }
}

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
]

/**
 * Number, money and date formatting for a locale, outside React (a chart, a test, a server).
 * In a component use `useLocale` from `@bonyad/ui/locale`, which returns the same functions for
 * the current locale.
 *
 * @example
 * const de = createFormatters('de-DE', { currency: 'EUR' })
 * de.formatNumber(1250000) // '1.250.000'
 * de.formatMoney(1250) // '1.250,00 €'
 * de.formatMoney(1250, { currency: 'USD' }) // '1.250,00 $'
 * de.formatDate('2026-12-01') // '1. Dez. 2026'
 *
 * @example
 * const fa = createFormatters('fa-IR')
 * fa.formatMoney(1250) // '۱٬۲۵۰ تومان'
 * fa.formatDate('2026-12-01') // '۱۰ آذر ۱۴۰۵'
 */
export function createFormatters(
  locale: string,
  { currency }: { currency?: string } = {},
): Formatters {
  const { dateLocale, language, calendar } = resolveLocale(locale)
  const formatNumber: Formatters['formatNumber'] = (value, options) => {
    const formatted = new Intl.NumberFormat(locale, options).format(value)
    // In RTL, UAX #9 turns EN digits after a Persian/Arabic word into AN, detaching the percent
    // sign (`ET`) so `۷۵٪` flips sides between standing alone and sitting inside a sentence.
    // Isolating the formatted percent keeps the sign on the same side everywhere.
    return options?.style === 'percent' ? `\u2068${formatted}\u2069` : formatted
  }
  const digits = Array.from({ length: 10 }, (_, digit) => formatNumber(digit))

  return {
    formatNumber,
    formatMoney: (
      value,
      { unit: ownUnit, currency: ownCurrency, ...numberOptions } = {},
    ) => {
      const own = ownCurrency ?? currency
      if (own && ownUnit === undefined)
        return formatNumber(value, {
          ...numberOptions,
          style: 'currency',
          currency: own,
        })
      const unit = ownUnit ?? moneyUnit(locale)
      const formatted = formatNumber(value, {
        ...numberOptions,
        style: 'decimal',
      })
      return unit ? `${formatted} ${unit}` : formatted
    },
    formatDate: (
      value,
      options = {
        day: 'numeric',
        month: calendar === 'persian' ? 'long' : 'short',
        year: 'numeric',
      },
    ) => {
      const date = toDate(value)
      if (!Number.isFinite(date.getTime())) return ''
      const format = new Intl.DateTimeFormat(dateLocale, options)
      if (language !== 'fa') return format.format(date)
      const parts = format.formatToParts(date)
      return (calendar === 'persian' ? inPersianOrder(parts) : parts)
        .map(({ type, value: text }) =>
          type === 'literal' ? text.replace(',', '،') : text,
        )
        .join('')
    },
    formatRelative: (value, now = Date.now()) => {
      const date = toDate(value)
      if (!Number.isFinite(date.getTime())) return ''
      const seconds = Math.round(
        (date.getTime() - new Date(now).getTime()) / 1000,
      )
      if (!Number.isFinite(seconds)) return ''
      const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
      for (const [unit, size] of RELATIVE_UNITS) {
        if (Math.abs(seconds) >= size)
          return formatter.format(Math.trunc(seconds / size), unit)
      }
      return formatter.format(0, 'second')
    },
    formatDigits: (value) =>
      String(value).replace(/[0-9]/g, (digit) => digits[Number(digit)]),
  }
}

/**
 * The unit beside an amount: the currency's symbol, «تومان» in Persian without a currency, else
 * nothing.
 *
 * @example
 * moneyUnit('de-DE', 'EUR') // '€'
 * moneyUnit('fa-IR') // 'تومان'
 * moneyUnit('en-US') // undefined
 */
export function moneyUnit(
  locale: string,
  currency?: string,
): string | undefined {
  if (currency)
    return new Intl.NumberFormat(locale, { style: 'currency', currency })
      .formatToParts(0)
      .find((part) => part.type === 'currency')?.value
  return new Intl.Locale(locale).language === 'fa' ? 'تومان' : undefined
}

const DATE_ORDER = ['weekday', 'day', 'month', 'year']

/**
 * CLDR's Persian-calendar patterns put a date with a month name back to front once it has a
 * weekday or lacks a day («۱۴۰۵ دی ۱, سه‌شنبه», «۱۴۰۵ دی»). Persian reads weekday, day, month, year;
 * the time, if any, stays after them. Numeric dates (`۱۴۰۵/۱۰/۱`) keep their order.
 */
function inPersianOrder(
  parts: Intl.DateTimeFormatPart[],
): Intl.DateTimeFormatPart[] {
  const month = parts.find((part) => part.type === 'month')
  if (!month || /\p{Nd}/u.test(month.value)) return parts
  const isDate = (part: Intl.DateTimeFormatPart) =>
    DATE_ORDER.includes(part.type)
  const start = parts.findIndex(isDate)
  const end = parts.findLastIndex(isDate) + 1
  const date = DATE_ORDER.flatMap(
    (type) => parts.find((part) => part.type === type) ?? [],
  ).flatMap((part, index) =>
    index ? [{ type: 'literal' as const, value: ' ' }, part] : [part],
  )
  return [...parts.slice(0, start), ...date, ...parts.slice(end)]
}

// The zero of each decimal digit block people type: Arabic, Persian, the Indic scripts, Thai, Lao,
// Tibetan, Burmese, Khmer and full-width.
const ZEROS = [...'٠۰०০੦૦୦௦౦೦൦๐໐༠၀០０'].map((zero) => zero.codePointAt(0)!)

/**
 * Converts the digits of other scripts (Persian ۰–۹, Arabic ٠–٩, Devanagari ०–९, …) to Latin
 * digits, for a value a person typed. Other characters are kept.
 *
 * @example
 * toLatinDigits('۰۹۱۲-۳۴۵') // '0912-345'
 */
export function toLatinDigits(value: string): string {
  return value.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0)!
    const zero = ZEROS.find((start) => code >= start && code < start + 10)
    return zero === undefined ? digit : String(code - zero)
  })
}

/**
 * Normalises text for search comparison across Persian and Arabic keyboards:
 * Arabic «ي» / «ى» → «ی», «ك» → «ک», «ۀ» → «ه», digits of every script → Latin,
 * diacritics and tatweel stripped, ZWNJ/ZWJ folded to a space, whitespace collapsed, and lowercased.
 * When `locale` is Arabic (`ar`), also folds hamza/alef variants (`أإآٱ` → `ا`, `ؤ` → `و`, `ئ` → `ی`)
 * and teh marbuta (`ة` → `ه`).
 *
 * Use only for comparing or sending a search query (`q`), never to rewrite what a person typed into
 * a form field. Your backend should apply the same folding to stored columns (for PostgreSQL:
 * `translate(lower(col), 'يكى٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', 'یکی01234567890123456789')`).
 *
 * @example
 * normalizeSearchText('علي ۱۲۳') === normalizeSearchText('علی 123') // true
 * normalizeSearchText('می‌شود') === normalizeSearchText('می شود') // true
 * normalizeSearchText('أحمد', 'ar-EG') === normalizeSearchText('احمد', 'ar-EG') // true
 */
export function normalizeSearchText(value: string, locale?: string): string {
  let text = toLatinDigits(value.normalize('NFKC'))
    .replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[\u200c\u200d]+/g, ' ')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ۀ/g, 'ه')
  if (locale && resolveLocale(locale).language === 'ar') {
    text = text
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ی')
  }
  return (locale ? text.toLocaleLowerCase(locale) : text.toLowerCase())
    .replace(/\s+/g, ' ')
    .trim()
}

const toDate = (value: DateValue): Date =>
  value instanceof Date
    ? value
    : typeof value === 'string' && isISODate(value)
      ? parseISODate(value)
      : new Date(value)

/**
 * Whether `value` is a plain ISO date (`yyyy-MM-dd`).
 *
 * @example
 * isISODate('2026-12-01') // true
 */
export function isISODate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value)
}

/**
 * Formats a `Date` as an ISO date (`yyyy-MM-dd`) in local time: the value format of `DatePicker`.
 *
 * @example
 * toISODate(new Date(2026, 11, 1)) // '2026-12-01'
 */
export function toISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Reads an ISO date (`yyyy-MM-dd`) as a local `Date` (midnight), with no time-zone shift.
 *
 * @example
 * parseISODate('2026-12-01') // new Date(2026, 11, 1)
 */
export function parseISODate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}
