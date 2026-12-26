import { useRavandStrings } from '@bonyad/ravand/app'
import { showModal } from '@bonyad/ravand/dialog'
import { useCan } from '@bonyad/ravand/router'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent } from '@bonyad/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { Skeleton } from '@bonyad/ui/skeleton'
import { IconArrowsExchange, IconPackage } from '@tabler/icons-react'
import { useMutation } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

import { CustomerHoverCard } from '@/modules/Customers/components/CustomerHoverCard'

import { updateOrderStatus } from '../../api'
import {
  getOrderStatusLabels,
  ORDER_STATUS_COLORS,
  ORDER_STATUSES,
} from '../../constants'
import { useOrdersMessages } from '../../messages'
import type { Order, OrderStatus } from '../../types'
import { CancelOrderDialog } from '../CancelOrderDialog'

interface BoardCardProps {
  order: Order
  canWrite: boolean
}

function BoardCard({ order, canWrite }: BoardCardProps) {
  const { locale, t } = useOrdersMessages()
  const { formatMoney, formatDate, formatNumber } = useRavandStrings()
  const labels = getOrderStatusLabels(locale)
  const update = useMutation(updateOrderStatus(order.id))
  const customerName =
    locale === 'en' ? (order.customerEn ?? order.customer) : order.customer
  const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const targetStatuses = ORDER_STATUSES.filter(
    (status) => status !== order.status,
  )

  const handleMove = (nextStatus: OrderStatus) => {
    if (nextStatus === 'cancelled') {
      void showModal(CancelOrderDialog, { order })
      return
    }
    update.mutate({ status: nextStatus })
  }

  return (
    <Card size="sm" className="gap-3">
      <CardContent className="flex flex-col gap-2.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <Link
            to="/orders/$id"
            params={{ id: order.id }}
            dir="ltr"
            className="font-mono text-sm font-semibold text-foreground underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            {order.code}
          </Link>
          {canWrite && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    disabled={update.isPending}
                    aria-label={t.board.moveOrderTo(order.code)}
                  />
                }
              >
                <IconArrowsExchange className="size-4" aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{t.board.moveTo}</DropdownMenuLabel>
                  {targetStatuses.map((status) => (
                    <DropdownMenuItem
                      key={status}
                      variant={
                        status === 'cancelled' ? 'destructive' : 'default'
                      }
                      onSelect={() => handleMove(status)}
                    >
                      {labels[status]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <div className="min-w-0 truncate text-sm">
          <CustomerHoverCard
            customerId={order.customerId}
            name={customerName}
            className="text-foreground"
          />
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <IconPackage className="size-3.5 shrink-0" aria-hidden />
            {t.board.itemsCount(formatNumber(itemsCount), itemsCount)}
          </span>
          <span className="tabular-nums">{formatDate(order.createdAt)}</span>
        </div>

        <div className="flex items-center justify-between gap-2 border-t pt-2">
          <span className="text-sm font-semibold tabular-nums">
            {formatMoney(order.total)}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

interface OrdersBoardProps {
  orders: Order[]
  counts?: Record<OrderStatus, number>
  sums?: Record<OrderStatus, number>
  isPending: boolean
  isError: boolean
  onRetry: () => void
  activeStatuses?: OrderStatus[]
}

/** Kanban board grouped by status, with column count, total sum, and keyboard-accessible «move to» menus. */
export function OrdersBoard({
  orders,
  counts,
  sums,
  isPending,
  isError,
  onRetry,
  activeStatuses,
}: OrdersBoardProps) {
  const can = useCan()
  const canWrite = can('orders.write')
  const { locale, t } = useOrdersMessages()
  const { formatMoney, formatNumber } = useRavandStrings()
  const labels = getOrderStatusLabels(locale)

  if (isPending) {
    return (
      <div
        className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        aria-busy="true"
      >
        {ORDER_STATUSES.map((status) => (
          <div
            key={status}
            className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-3"
          >
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-28 w-full rounded-lg" />
            <Skeleton className="h-28 w-full rounded-lg" />
          </div>
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <p className="text-sm font-medium text-destructive">
            {t.board.loadError}
          </p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            {t.board.retry}
          </Button>
        </CardContent>
      </Card>
    )
  }

  const visibleStatuses =
    activeStatuses && activeStatuses.length > 0
      ? ORDER_STATUSES.filter((status) => activeStatuses.includes(status))
      : ORDER_STATUSES

  return (
    <div
      data-slot="orders-board"
      className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
    >
      {visibleStatuses.map((status) => {
        const columnOrders = orders.filter((order) => order.status === status)
        const count = counts?.[status] ?? columnOrders.length
        const sum =
          sums?.[status] ??
          columnOrders.reduce((acc, order) => acc + order.total, 0)

        return (
          <section
            key={status}
            aria-label={labels[status]}
            data-status={status}
            className="flex min-w-0 flex-col gap-3 rounded-xl border bg-muted/30 p-3"
          >
            <header className="flex flex-col gap-1 border-b pb-2.5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary" color={ORDER_STATUS_COLORS[status]}>
                  {labels[status]}
                </Badge>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">
                  {formatNumber(count)}
                </span>
              </div>
              <p className="text-sm font-semibold tabular-nums">
                {formatMoney(sum)}
              </p>
            </header>

            {columnOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                {t.board.emptyColumn}
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {columnOrders.map((order) => (
                  <BoardCard key={order.id} order={order} canWrite={canWrite} />
                ))}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
