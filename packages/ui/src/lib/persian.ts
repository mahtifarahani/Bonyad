/**
 * Persian formatting and parsing for numbers, money and dates.
 *
 * Display uses `Intl` with the `fa-IR` locale (Persian digits, Jalali calendar).
 * Values stay machine-friendly: numbers are `number`, dates are ISO strings
 * (`yyyy-MM-dd`) or `Date`.
 */
import {
  format as formatJalali,
  isValid,
  parse as parseJalali,
} from 'date-fns-jalali'

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹'
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩'

/**
 * Converts Persian (۰–۹) and Arabic (٠–٩) digits to Latin digits. Other characters are kept.
 *
 * @example
 * toLatinDigits('۰۹۱۲-۳۴۵') // '0912-345'
 */
export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const persian = PERSIAN_DIGITS.indexOf(digit)
    return String(persian !== -1 ? persian : ARABIC_DIGITS.indexOf(digit))
  })
}

/**
 * Converts Latin digits to Persian digits. Other characters are kept.
 *
 * In a Persian UI no Latin digit belongs inside Persian text: a number goes through `formatNumber`,
 * and a string with digits in it (a time, a phone number, a code) through `toPersianDigits`.
 *
 * @example
 * toPersianDigits('ORD-1405') // 'ORD-۱۴۰۵'
 * toPersianDigits(42) // '۴۲'
 * toPersianDigits('13:30') // '۱۳:۳۰'
 */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(
    /[0-9]/g,
    (digit) => PERSIAN_DIGITS[Number(digit)],
  )
}

/**
 * Formats a number with Persian digits and thousands separators. Use it for every number shown in
 * a Persian UI, also inside a sentence or next to a unit.
 *
 * @example
 * formatNumber(1250000) // '۱٬۲۵۰٬۰۰۰'
 * `${formatNumber(home.area)} متری` // '۶۵ متری', never '65 متری'
 * formatNumber(2.5, { maximumFractionDigits: 1 }) // '۲٫۵'
 */
export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  return new Intl.NumberFormat('fa-IR', options).format(value)
}

/**
 * Formats an amount of money with Persian digits and a unit (toman by default).
 *
 * @example
 * formatMoney(1250000) // '۱٬۲۵۰٬۰۰۰ تومان'
 * formatMoney(1250000, { unit: 'ریال' }) // '۱٬۲۵۰٬۰۰۰ ریال'
 */
export function formatMoney(
  value: number,
  { unit = 'تومان' }: { unit?: string } = {},
): string {
  return `${formatNumber(value)} ${unit}`
}

const ONES =
  ' یک دو سه چهار پنج شش هفت هشت نه ده یازده دوازده سیزده چهارده پانزده شانزده هفده هجده نوزده'.split(
    ' ',
  )
const TENS = '  بیست سی چهل پنجاه شصت هفتاد هشتاد نود'.split(' ')
const HUNDREDS = ' صد دویست سیصد چهارصد پانصد ششصد هفتصد هشتصد نهصد'.split(' ')
const SCALES = ' هزار میلیون میلیارد تریلیون کوادریلیون'.split(' ')

/** 0–999 as words, without zeros. */
const groupWords = (group: number): string[] => {
  const rest = group % 100
  return [
    HUNDREDS[Math.floor(group / 100)],
    ...(rest < 20
      ? [ONES[rest]]
      : [TENS[Math.floor(rest / 10)], ONES[rest % 10]]),
  ].filter(Boolean)
}

/**
 * Writes a whole number in Persian words, e.g. under an amount the user typed. A fraction is dropped.
 *
 * @example
 * numberToWords(1250000) // 'یک میلیون و دویست و پنجاه هزار'
 * `${numberToWords(1250000)} تومان` // 'یک میلیون و دویست و پنجاه هزار تومان'
 */
export function numberToWords(value: number): string {
  let rest = Math.trunc(Math.abs(value))
  if (!Number.isSafeInteger(rest))
    throw new RangeError(`numberToWords cannot write ${value}`)
  if (rest === 0) return 'صفر'
  const groups: string[] = []
  for (let scale = 0; rest > 0; scale++, rest = Math.floor(rest / 1000)) {
    const group = rest % 1000
    if (!group) continue
    // «هزار», not «یک هزار»; but «یک میلیون».
    const words =
      scale === 1 && group === 1 ? '' : groupWords(group).join(' و ')
    groups.unshift(`${words} ${SCALES[scale]}`.trim())
  }
  return `${value < 0 ? 'منفی ' : ''}${groups.join(' و ')}`
}

const toDate = (value: Date | string | number): Date =>
  value instanceof Date
    ? value
    : typeof value === 'string' && isISODate(value)
      ? parseISODate(value)
      : new Date(value)

/**
 * Formats a date in the Jalali calendar with Persian digits. Plain `yyyy-MM-dd` strings are read as
 * local dates (no time-zone shift). For a time alone (`13:30`) pass `{ timeStyle: 'short' }`.
 *
 * @example
 * formatDate('2026-12-01') // '۱۰ آذر ۱۴۰۵'
 * formatDate('2026-12-22', { dateStyle: 'full' }) // 'سه‌شنبه ۱ دی ۱۴۰۵'
 * formatDate(order.createdAt, { timeStyle: 'short' }) // '۱۴:۳۰'
 * formatDate(order.createdAt, { dateStyle: 'short', timeStyle: 'short' }) // '۱۴۰۵/۹/۱۰، ۱۴:۳۰'
 */
export function formatDate(
  value: Date | string | number,
  options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  },
): string {
  const parts = new Intl.DateTimeFormat(
    'fa-IR-u-ca-persian',
    options,
  ).formatToParts(toDate(value))
  return inPersianOrder(parts)
    .map(({ type, value: text }) =>
      type === 'literal' ? text.replace(',', '،') : text,
    )
    .join('')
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
  if (!month || /[\d۰-۹]/.test(month.value)) return parts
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

/**
 * Parses a Jalali date typed by a person (`1405/9/10`, `۱۴۰۵-۰۹-۱۰`, …) into a `Date`, or `null`
 * if it isn't a valid date.
 *
 * @example
 * parseJalaliDate('۱۴۰۵/۰۹/۱۰') // Date for 2026-12-01
 * parseJalaliDate('1405/13/01') // null
 */
export function parseJalaliDate(value: string): Date | null {
  const normalized = toLatinDigits(value).trim().replace(/[-.]/g, '/')
  if (!/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(normalized)) return null
  const date = parseJalali(normalized, 'yyyy/M/d', new Date(2000, 0, 1))
  return isValid(date) &&
    formatJalali(date, 'yyyy/M/d') === normalized.replace(/\/0/g, '/')
    ? date
    : null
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
 * Formats the distance from `now` in Persian, e.g. for "updated 3 hours ago".
 *
 * @example
 * formatRelative(Date.now() - 3 * 60 * 60 * 1000) // '۳ ساعت پیش'
 * formatRelative(Date.now() - 10_000) // 'اکنون'
 */
export function formatRelative(
  value: Date | string | number,
  now: Date | number = Date.now(),
): string {
  const seconds = Math.round(
    (toDate(value).getTime() - new Date(now).getTime()) / 1000,
  )
  const formatter = new Intl.RelativeTimeFormat('fa', { numeric: 'auto' })
  for (const [unit, size] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= size)
      return formatter.format(Math.trunc(seconds / size), unit)
  }
  return formatter.format(0, 'second')
}

/** Whether `value` is a plain ISO date (`yyyy-MM-dd`). */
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
