'use client'

import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * A number in the panel's digits and separators (`1,250`; `۱٬۲۵۰` in Persian), «—» when empty.
 *
 * @example
 * col.accessor('qty', { header: 'تعداد', cell: ({ cell }) => <cell.NumberCell /> })
 */
export function NumberCell({
  options,
}: {
  options?: Intl.NumberFormatOptions
}) {
  const t = useRavandStrings()
  const value = useCellContext<number | null | undefined>().getValue()
  if (isEmptyValue(value))
    return <span className="tabular-nums">{EMPTY_CELL}</span>
  const num = Number(value)
  return (
    <span className="tabular-nums">
      {Number.isFinite(num) ? t.formatNumber(num, options) : EMPTY_CELL}
    </span>
  )
}
