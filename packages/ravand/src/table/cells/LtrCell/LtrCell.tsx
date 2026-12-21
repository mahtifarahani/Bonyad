import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * Left-to-right text inside the RTL table: codes, phone numbers, emails. «—» when empty.
 *
 * @example
 * col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> })
 */
export function LtrCell() {
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  return (
    <span dir="ltr" className="inline-block whitespace-nowrap">
      {String(value)}
    </span>
  )
}
