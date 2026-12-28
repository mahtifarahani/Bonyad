'use client'

import { useLocale } from '@bonyad/ui/locale'

import { useRavandStrings } from '../../../app'
import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * An amount of money in the panel's currency and digits (`$1,250.00` with `currency="USD"` on
 * `RavandProvider`; `۱٬۲۵۰٬۰۰۰ تومان` in Persian), in a `currency` of its own, or with a `unit` text
 * after it. Outside Persian, an amount with none of them is a bare number. «—» when empty.
 *
 * @example
 * col.accessor('total', { header: 'مبلغ', cell: ({ cell }) => <cell.MoneyCell /> })
 * // Each row has its own currency:
 * col.accessor('total', {
 *   header: 'Total',
 *   cell: ({ cell, row }) => <cell.MoneyCell currency={row.original.currency} />,
 * })
 */
export function MoneyCell({
  unit,
  currency,
}: {
  /** A text after the amount instead of a currency: `'points'`. */
  unit?: string
  /** This amount's ISO 4217 currency (default: the panel's). */
  currency?: string
}) {
  const t = useRavandStrings()
  const { formatMoney } = useLocale()
  const value = useCellContext<number | null | undefined>().getValue()
  if (isEmptyValue(value))
    return <span className="whitespace-nowrap tabular-nums">{EMPTY_CELL}</span>
  const num = Number(value)
  return (
    <span className="whitespace-nowrap tabular-nums">
      {!Number.isFinite(num)
        ? EMPTY_CELL
        : currency
          ? formatMoney(num, { unit, currency })
          : t.formatMoney(num, unit)}
    </span>
  )
}
