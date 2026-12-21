import { formatNumber } from '@bonyad/ui/lib/persian'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * A number with Persian digits and separators (`۱٬۲۵۰`), «—» when empty.
 *
 * @example
 * col.accessor('qty', { header: 'تعداد', cell: ({ cell }) => <cell.NumberCell /> })
 */
export function NumberCell({
  options,
}: {
  options?: Intl.NumberFormatOptions
}) {
  const value = useCellContext<number | null | undefined>().getValue()
  return (
    <span className="tabular-nums">
      {isEmptyValue(value) ? EMPTY_CELL : formatNumber(Number(value), options)}
    </span>
  )
}
