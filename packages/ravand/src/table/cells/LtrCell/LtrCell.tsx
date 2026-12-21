import type { ComponentProps } from 'react'

import { cn } from 'tailwind-variants'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * `LtrCell`'s props: any `<span>` prop (`className`, `title`, `data-*`, …) but its content.
 *
 * @example
 * const mono: LtrCellProps = { className: 'font-mono' }
 */
export type LtrCellProps = Omit<ComponentProps<'span'>, 'children' | 'dir'>

/**
 * Left-to-right text inside the RTL table: codes, phone numbers, emails. «—» when empty. Props go
 * to the `<span>`, and `className` is merged with its own classes.
 *
 * @example
 * col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> })
 * col.accessor('sku', { header: 'SKU', cell: ({ cell }) => <cell.LtrCell className="font-mono" /> })
 */
export function LtrCell({ className, ...props }: LtrCellProps) {
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  return (
    <span
      {...props}
      dir="ltr"
      className={cn('inline-block whitespace-nowrap', className)}
    >
      {String(value)}
    </span>
  )
}
