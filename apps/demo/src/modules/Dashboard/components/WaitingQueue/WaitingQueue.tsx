import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconClock,
  IconPackageOff,
  IconTruckDelivery,
} from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { DashboardWaiting } from '../../types'

interface WaitingQueueProps {
  waiting: DashboardWaiting
}

/** Work-first strip: open orders and stock alerts that need action now, each linking to its filtered list. */
export function WaitingQueue({ waiting }: WaitingQueueProps) {
  const { locale, isRtl } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)
  const ArrowIcon = isRtl ? IconArrowLeft : IconArrowRight

  const tasks = [
    {
      key: 'pending',
      title: copy.waiting.pendingTitle,
      count: waiting.pendingOrdersCount,
      subtitle:
        waiting.pendingOrdersCount > 0
          ? t.formatMoney(waiting.pendingOrdersValue)
          : copy.waiting.noneWaiting,
      icon: IconClock,
      color: 'warning' as const,
      to: '/orders' as const,
      search: { status: ['pending' as const] },
    },
    {
      key: 'toShip',
      title: copy.waiting.toShipTitle,
      count: waiting.toShipOrdersCount,
      subtitle:
        waiting.toShipOrdersCount > 0
          ? t.formatMoney(waiting.toShipOrdersValue)
          : copy.waiting.noneWaiting,
      icon: IconTruckDelivery,
      color: 'info' as const,
      to: '/orders' as const,
      search: { status: ['paid' as const] },
    },
    {
      key: 'outOfStock',
      title: copy.waiting.outOfStockTitle,
      count: waiting.outOfStockCount,
      subtitle:
        waiting.outOfStockCount > 0
          ? copy.waiting.needsRestock
          : copy.waiting.noneWaiting,
      icon: IconPackageOff,
      color: 'destructive' as const,
      to: '/products' as const,
      search: { status: ['out_of_stock' as const] },
    },
    {
      key: 'lowStock',
      title: copy.waiting.lowStockTitle,
      count: waiting.lowStockCount,
      subtitle:
        waiting.lowStockCount > 0
          ? copy.waiting.belowThreshold
          : copy.waiting.noneWaiting,
      icon: IconAlertTriangle,
      color: 'warning' as const,
      to: '/products' as const,
      search: { sort: 'stock' as const },
    },
  ]

  return (
    <section
      aria-label={copy.waiting.heading}
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {tasks.map((task) => {
        const Icon = task.icon
        const hasWork = task.count > 0
        return (
          <Link
            key={task.key}
            to={task.to}
            search={task.search as never}
            className={cn(
              'group flex items-start justify-between gap-3 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
              hasWork &&
                task.color === 'destructive' &&
                'border-destructive/30',
              hasWork && task.color === 'warning' && 'border-warning/30',
            )}
          >
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-center gap-2">
                <Icon
                  className={cn(
                    'size-4 shrink-0',
                    hasWork &&
                      task.color === 'destructive' &&
                      'text-destructive',
                    hasWork && task.color === 'warning' && 'text-warning',
                    hasWork && task.color === 'info' && 'text-info',
                    !hasWork && 'text-muted-foreground',
                  )}
                  aria-hidden
                />
                <span className="truncate text-sm font-medium text-foreground">
                  {task.title}
                </span>
              </div>
              <span className="truncate text-xs text-muted-foreground tabular-nums">
                {task.subtitle}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Badge
                variant="secondary"
                color={hasWork ? task.color : 'secondary'}
                className="tabular-nums"
              >
                {t.formatNumber(task.count)}
              </Badge>
              <ArrowIcon
                className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                aria-hidden
              />
            </div>
          </Link>
        )
      })}
    </section>
  )
}
