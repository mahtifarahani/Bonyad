'use client'

import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * A date (ISO string, `Date` or timestamp) in the panel's language and calendar: `Dec 1, 2026` in
 * `en-US`, `۱۰ آذر ۱۴۰۵` in `fa-IR`, or with `withTime` `۱۴۰۵/۹/۱۰، ۱۴:۳۰`.
 * «—» when empty.
 *
 * @example
 * col.accessor('createdAt', { header: 'تاریخ ثبت', cell: ({ cell }) => <cell.DateCell /> })
 */
export function DateCell({ withTime = false }: { withTime?: boolean }) {
  const t = useRavandStrings()
  const value = useCellContext<
    string | number | Date | null | undefined
  >().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  const date =
    value instanceof Date ? value : new Date(value as string | number)
  if (!Number.isFinite(date.getTime())) return <>{EMPTY_CELL}</>
  let formatted = ''
  try {
    formatted = t.formatDate(
      value as string | number | Date,
      withTime ? { dateStyle: 'short', timeStyle: 'short' } : undefined,
    )
  } catch {
    return <>{EMPTY_CELL}</>
  }
  if (!formatted) return <>{EMPTY_CELL}</>
  return <span className="whitespace-nowrap">{formatted}</span>
}
