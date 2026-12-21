import { formatMoney } from '@bonyad/ui/lib/persian'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * An amount of money with Persian digits and the unit (`۱٬۲۵۰٬۰۰۰ تومان`), «—» when empty.
 *
 * @example
 * col.accessor('total', { header: 'مبلغ', cell: ({ cell }) => <cell.MoneyCell /> })
 */
export function MoneyCell({ unit }: { unit?: string }) {
  const value = useCellContext<number | null | undefined>().getValue()
  return (
    <span className="whitespace-nowrap tabular-nums">
      {isEmptyValue(value) ? EMPTY_CELL : formatMoney(Number(value), { unit })}
    </span>
  )
}
