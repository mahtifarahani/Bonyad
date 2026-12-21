import { useRavandStrings } from '@bonyad/ravand/app'
import { cn } from 'tailwind-variants'

import { getOrderStatusLabels, ORDER_STATUSES } from '../../constants'
import { useOrdersMessages } from '../../messages'
import type { OrderStatus } from '../../types'

interface OrderStatusStripProps {
  /** Orders per status; the cards show «—» until they load. */
  counts?: Record<OrderStatus, number>
  /** The active status filter (`?status=`). */
  status?: OrderStatus[]
  /** A status to filter by, or `undefined` to clear the filter. */
  onChange: (status: OrderStatus | undefined) => void
}

/** A row of status cards above the list: live counts that also filter the table. */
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
  const total = counts
    ? ORDER_STATUSES.reduce((sum, key) => sum + counts[key], 0)
    : undefined

  const items: {
    key: string
    label: string
    count?: number
    selected: boolean
    /** The status this card filters by; none for «all». */
    value?: OrderStatus
  }[] = [
    { key: 'all', label: t.strip.all, count: total, selected: all },
    ...ORDER_STATUSES.map((key) => ({
      key,
      label: labels[key],
      count: counts?.[key],
      selected: active === key,
      value: key,
    })),
  ]

  return (
    <fieldset className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-5">
      <legend className="sr-only">{t.strip.label}</legend>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          aria-pressed={item.selected}
          onClick={() => onChange(item.selected ? undefined : item.value)}
          className={cn(
            'flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2 text-start transition-[color,background-color,border-color,scale] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.985] motion-reduce:active:scale-100',
            item.selected
              ? 'border-primary bg-primary/10 text-foreground'
              : 'border-border bg-card text-card-foreground hover:bg-muted',
          )}
        >
          <span className="text-sm text-muted-foreground">{item.label}</span>
          <span className="text-lg font-semibold tabular-nums">
            {item.count === undefined ? '—' : formatNumber(item.count)}
          </span>
        </button>
      ))}
    </fieldset>
  )
}
