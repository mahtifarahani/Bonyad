'use client'

import { Truncate } from '@bonyad/ui/truncate'
import { cn } from 'tailwind-variants'

import { useCellContext } from '../../tableContexts'

/** An empty value: `null`, `undefined` or `''`. */
export const isEmptyValue = (value: unknown) =>
  value === null || value === undefined || value === ''

/** Shown for an empty value in every Ravand cell. */
export const EMPTY_CELL = '—'

export interface TextCellProps {
  /**
   * Cut long text to one line with an ellipsis and show the full value in a `Tooltip` when it
   * overflows (`Truncate`). Pass `true` for the default `max-w-56` cap, or a Tailwind width class
   * such as `'max-w-40'`.
   */
  truncate?: boolean | string
  className?: string
}

/**
 * The cell's value as text, «—» when empty. Pass `truncate` (or a `max-w-*` class) for long values
 * such as addresses or file titles so cut text stays readable on hover.
 *
 * @example
 * col.accessor('customer', { header: 'مشتری', cell: ({ cell }) => <cell.TextCell /> })
 *
 * @example
 * col.accessor('address', { header: 'نشانی', cell: ({ cell }) => <cell.TextCell truncate="max-w-48" /> })
 */
export function TextCell({ truncate, className }: TextCellProps = {}) {
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  const text = String(value)
  if (truncate) {
    return (
      <Truncate
        className={cn(
          typeof truncate === 'string' ? truncate : 'max-w-56',
          className,
        )}
      >
        {text}
      </Truncate>
    )
  }
  return className ? <span className={className}>{text}</span> : <>{text}</>
}
