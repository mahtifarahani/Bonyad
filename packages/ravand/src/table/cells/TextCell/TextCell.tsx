import { useCellContext } from '../../tableContexts'

/** An empty value: `null`, `undefined` or `''`. */
export const isEmptyValue = (value: unknown) =>
  value === null || value === undefined || value === ''

/** Shown for an empty value in every Ravand cell. */
export const EMPTY_CELL = '—'

/**
 * The cell's value as text, «—» when empty.
 *
 * @example
 * col.accessor('customer', { header: 'مشتری', cell: ({ cell }) => <cell.TextCell /> })
 */
export function TextCell() {
  const value = useCellContext().getValue()
  return <>{isEmptyValue(value) ? EMPTY_CELL : String(value)}</>
}
