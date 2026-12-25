/**
 * Persian text, always: the `fa-IR` formatters (Persian digits, Jalali calendar) as plain functions,
 * plus what only Persian has (numbers in words, typed Jalali dates). In an app with more than one
 * language use `useLocale` from `@bonyad/ui/locale`, or `createFormatters` from
 * `@bonyad/ui/lib/locale`.
 */
import {
  format as formatJalali,
  isValid,
  parse as parseJalali,
} from 'date-fns-jalali'

import { createFormatters, type DateValue, toLatinDigits } from '@/lib/locale'

export { isISODate, parseISODate, toISODate, toLatinDigits } from '@/lib/locale'

const fa = createFormatters('fa-IR')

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
  return fa.formatDigits(value)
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
  return fa.formatNumber(value, options)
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
  options?: { unit?: string },
): string {
  return fa.formatMoney(value, options)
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
  value: DateValue,
  options?: Intl.DateTimeFormatOptions,
): string {
  return fa.formatDate(value, options)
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

/**
 * Formats the distance from `now` in Persian, e.g. for "updated 3 hours ago".
 *
 * @example
 * formatRelative(Date.now() - 3 * 60 * 60 * 1000) // '۳ ساعت پیش'
 * formatRelative(Date.now() - 10_000) // 'اکنون'
 */
export function formatRelative(value: DateValue, now?: Date | number): string {
  return fa.formatRelative(value, now)
}
