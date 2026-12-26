import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { IconArrowLeft, IconArrowRight } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { CustomerHoverCard } from '@/modules/Customers/components/CustomerHoverCard'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { OrderStatus, RecentOrderSummary } from '../../types'

const STATUS_COLORS = {
  pending: 'warning',
  paid: 'success',
  shipped: 'info',
  cancelled: 'destructive',
} as const satisfies Record<
  OrderStatus,
  'warning' | 'success' | 'info' | 'destructive'
>

interface RecentOrdersCardProps {
  orders: RecentOrderSummary[]
}

export function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  const { locale, isRtl } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)
  const ArrowIcon = isRtl ? IconArrowLeft : IconArrowRight

  return (
    <Card>
      <CardHeader>
        <CardTitle>{copy.recentOrders.title}</CardTitle>
        <CardDescription>{copy.recentOrders.description}</CardDescription>
        <CardAction>
          <Link
            to="/orders"
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            {copy.recentOrders.viewAll}
            <ArrowIcon data-icon="inline-end" aria-hidden="true" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="gap-2">
        {orders.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {copy.recentOrders.empty}
          </p>
        ) : (
          <div className="divide-y divide-border/70">
            {orders.map((order) => {
              const customerName =
                locale === 'en'
                  ? (order.customerEn ?? order.customer)
                  : order.customer
              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors hover:bg-muted/50"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <Link
                        to="/orders/$id"
                        params={{ id: order.id }}
                        dir="ltr"
                        className="font-mono text-xs font-semibold text-foreground underline-offset-4 hover:underline"
                      >
                        {order.code}
                      </Link>
                      <Badge
                        variant="secondary"
                        color={STATUS_COLORS[order.status]}
                      >
                        {copy.statuses[order.status]}
                      </Badge>
                    </div>
                    <CustomerHoverCard
                      customerId={order.customerId}
                      name={customerName}
                      className="truncate text-sm font-medium"
                    />
                  </div>
                  <div className="flex flex-col items-end gap-0.5 text-end">
                    <span className="text-sm font-semibold tabular-nums">
                      {t.formatMoney(order.total)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {t.formatDate(order.createdAt)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
