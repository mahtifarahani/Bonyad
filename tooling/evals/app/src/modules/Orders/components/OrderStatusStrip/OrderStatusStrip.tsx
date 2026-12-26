import { useRavandStrings } from '@bonyad/ravand/app'
import { useEffect, useRef } from 'react'
import { cn } from 'tailwind-variants'

import { getOrderStatusLabels, ORDER_STATUSES } from '../../constants'
import { useOrdersMessages } from '../../messages'
import type { OrderStatus } from '../../types'

interface OrderStatusStripProps {
  /** Orders per status; they show «—» until they load. */
  counts?: Record<OrderStatus, number>
  /** The active status filter (`?status=`). */
  status?: OrderStatus[]
  /** A status to filter by, or `undefined` to clear the filter. */
  onChange: (status: OrderStatus | undefined) => void
}

/**
 * Live status counts above the list that also filter the table: one scrollable row of tabs on
 * phones, so the list stays near the top, and a row of cards from `sm` up.
 */
export function OrderStatusStrip({
  counts,
  status,
  onChange,
}: OrderStatusStripProps) {
  const { formatNumber } = useRavandStrings()
  const { locale, t } = useOrdersMessages()
  const labels = getOrderStatusLabels(locale)
  const active = status?.length === 1 ? status[0] : undefined
  const all = status === undefined || status.length === 0
  const selectedKey = all ? 'all' : active
  const total = counts
    ? ORDER_STATUSES.reduce((sum, key) => sum + counts[key], 0)
    : undefined

  // A deep link can select a tab that is off-screen on a phone. Only the row scrolls, not the page,
  // and only once the counts are in, because they widen the tabs.
  const loaded = counts !== undefined
  const rowRef = useRef<HTMLFieldSetElement>(null)
  useEffect(() => {
    if (!loaded) return
    const row = rowRef.current
    const selected = row?.querySelector(`[data-key="${selectedKey}"]`)
    if (!row || !selected) return
    const rowBox = row.getBoundingClientRect()
    const box = selected.getBoundingClientRect()
    row.scrollBy({
      left: box.left + box.width / 2 - (rowBox.left + rowBox.width / 2),
    })
  }, [loaded, selectedKey])

  const items: {
    key: string
    label: string
    count?: number
    selected: boolean
    /** The status this item filters by; none for «all». */
    value?: OrderStatus
  }[] = [
    {
      key: 'all',
      label: t.strip.all,
      count: total,
      selected: selectedKey === 'all',
    },
    ...ORDER_STATUSES.map((key) => ({
      key,
      label: labels[key],
      count: counts?.[key],
      selected: selectedKey === key,
      value: key,
    })),
  ]

  return (
    <fieldset
      ref={rowRef}
      className="-mx-4 no-scrollbar flex min-w-0 overflow-x-auto scroll-smooth border-b px-4 motion-reduce:scroll-auto sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-2 sm:overflow-visible sm:border-b-0 sm:px-0"
    >
      <legend className="sr-only">{t.strip.label}</legend>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          data-key={item.key}
          aria-pressed={item.selected}
          onClick={() => onChange(item.selected ? undefined : item.value)}
          className={cn(
            'flex h-11 shrink-0 items-center gap-1.5 border-b-2 px-3 text-sm whitespace-nowrap transition-[color,background-color,border-color,scale] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:focus-visible:ring-inset',
            'sm:h-auto sm:flex-col sm:items-start sm:gap-0.5 sm:rounded-lg sm:border sm:py-2 sm:text-start sm:active:scale-[0.985] sm:motion-reduce:active:scale-100',
            item.selected
              ? 'border-primary font-medium text-foreground sm:bg-primary/10 sm:font-normal'
              : 'border-transparent text-muted-foreground sm:border-border sm:bg-card sm:hover:bg-muted',
          )}
        >
          <span className="sm:text-muted-foreground">{item.label}</span>
          <span className="text-muted-foreground sm:text-lg sm:font-semibold sm:text-foreground">
            {item.count === undefined ? '—' : formatNumber(item.count)}
          </span>
        </button>
      ))}
    </fieldset>
  )
}
