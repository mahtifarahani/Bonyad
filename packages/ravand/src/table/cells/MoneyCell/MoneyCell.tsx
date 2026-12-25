import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * An amount of money in the panel's currency and digits (`$1,250.00`; `۱٬۲۵۰٬۰۰۰ تومان` in Persian),
 * or with a `unit` of its own. «—» when empty.
 *
 * @example
 * col.accessor('total', { header: 'مبلغ', cell: ({ cell }) => <cell.MoneyCell /> })
 */
export function MoneyCell({ unit }: { unit?: string }) {
  const t = useRavandStrings()
  const value = useCellContext<number | null | undefined>().getValue()
  return (
    <span className="whitespace-nowrap tabular-nums">
      {isEmptyValue(value) ? EMPTY_CELL : t.formatMoney(Number(value), unit)}
    </span>
  )
}
