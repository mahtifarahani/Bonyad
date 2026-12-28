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
  return (
    <span className="block text-end tabular-nums">
      {isEmptyValue(value)
        ? EMPTY_CELL
        : t.formatNumber(Number(value), options)}
    </span>
  )
}
