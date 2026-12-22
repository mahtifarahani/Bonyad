import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import {
  IconArrowUpRight,
  IconCoin,
  IconPackage,
  IconTrendingUp,
  IconUsers,
} from '@tabler/icons-react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { DashboardKpis } from '../../types'

interface KpiGridProps {
  kpis: DashboardKpis
}

export function KpiGrid({ kpis }: KpiGridProps) {
  const { locale } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)

  const formatDelta = (value: number) =>
    t.formatNumber(value / 100, {
      style: 'percent',
      maximumFractionDigits: 1,
      signDisplay: 'exceptZero',
    })

  const items = [
    {
      key: 'revenue',
      title: copy.kpis.totalRevenue,
      value: t.formatMoney(kpis.totalRevenue),
      delta: formatDelta(kpis.revenueChangePct),
      icon: IconCoin,
    },
    {
      key: 'orders',
      title: copy.kpis.totalOrders,
      value: t.formatNumber(kpis.totalOrders),
      delta: formatDelta(kpis.ordersChangePct),
      icon: IconPackage,
    },
    {
      key: 'customers',
      title: copy.kpis.activeCustomers,
      value: t.formatNumber(kpis.activeCustomers),
      delta: formatDelta(kpis.customersChangePct),
      icon: IconUsers,
    },
    {
      key: 'fulfillment',
      title: copy.kpis.fulfillmentRate,
      value: t.formatNumber(kpis.fulfillmentRate / 100, {
        style: 'percent',
        maximumFractionDigits: 1,
      }),
      delta: formatDelta(kpis.fulfillmentChangePct),
      icon: IconTrendingUp,
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.key} size="sm">
            <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {item.title}
              </CardTitle>
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <Icon className="size-4" />
              </span>
            </CardHeader>
            <CardContent className="gap-2">
              <div className="text-2xl font-bold tracking-tight">
                {item.value}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="secondary" className="gap-1">
                  <IconArrowUpRight className="size-3" aria-hidden="true" />
                  <span dir="ltr">{item.delta}</span>
                </Badge>
                <span>{copy.kpis.vsPrevious}</span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
