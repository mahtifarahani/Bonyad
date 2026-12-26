import { isISODate, parseISODate, toISODate } from '@/lib/locale'

/** The date of an ISO `yyyy-MM-dd` value, or `undefined` when it is no real date (`2026-13-45`). */
export function parseValidISODate(value: string): Date | undefined {
  if (!isISODate(value)) return undefined
  const date = parseISODate(value)
  return toISODate(date) === value ? date : undefined
}
