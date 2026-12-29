'use client'

import type { ComponentProps } from 'react'

import { useLocale } from '@bonyad/ui/locale'
import { cn } from 'tailwind-variants'

import { useCellContext } from '../../tableContexts'
import { EMPTY_CELL, isEmptyValue } from '../TextCell/TextCell'

/**
 * `LtrCell`'s props: `digits`, and any `<span>` prop (`className`, `title`, `data-*`, …) but its content.
 *
 * @example
 * const mono: LtrCellProps = { className: 'font-mono' }
 */
export interface LtrCellProps extends Omit<
  ComponentProps<'span'>,
  'children' | 'dir'
> {
  /** Show the panel's own digits (۰۹۱۲… in Persian): for a phone number or a national ID. */
  digits?: boolean
}

/**
 * Left-to-right text inside the RTL table: codes, phone numbers, emails. «—» when empty. The text
 * stays as it is, Latin digits included, so it can be copied and searched; `digits` shows the
 * panel's own, for phone numbers and national IDs. Props go to the `<span>`, and `className` is
 * merged with its own classes.
 *
 * @example
 * col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> })
 * col.accessor('phone', { header: 'موبایل', cell: ({ cell }) => <cell.LtrCell digits /> })
 * col.accessor('sku', { header: 'SKU', cell: ({ cell }) => <cell.LtrCell className="font-mono" /> })
 */
export function LtrCell({
  digits = false,
  className,
  title,
  ...props
}: LtrCellProps) {
  const { formatDigits } = useLocale()
  const value = useCellContext().getValue()
  if (isEmptyValue(value)) return <>{EMPTY_CELL}</>
  const text = digits ? formatDigits(String(value)) : String(value)
  return (
    <span
      title={title ?? text}
      {...props}
      dir="ltr"
      className={cn('inline-block max-w-full truncate align-bottom', className)}
    >
      {text}
    </span>
  )
}
