import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * A date (ISO string, `Date` or timestamp) in the Jalali calendar: `۱۰ آذر ۱۴۰۵`, or with
 * `withTime` `۱۴۰۵/۹/۱۰، ۱۴:۳۰`; Gregorian with Latin digits in an LTR panel (`Dec 1, 2026`).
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
  return (
    <span className="whitespace-nowrap">
      {t.formatDate(
        value as string | number | Date,
        withTime ? { dateStyle: 'short', timeStyle: 'short' } : undefined,
      )}
    </span>
  )
}
