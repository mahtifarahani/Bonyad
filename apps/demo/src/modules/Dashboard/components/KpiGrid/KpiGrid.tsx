import { useRavandStrings } from '@bonyad/ravand/app'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconMinus,
} from '@tabler/icons-react'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { useDashboardCopy } from '../../messages'
import type { DashboardKpis } from '../../types'

interface KpiGridProps {
  kpis: DashboardKpis
}

/** Compact secondary period metrics sharing one card separated by dividers. */
export function KpiGrid({ kpis }: KpiGridProps) {
  const { locale } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useDashboardCopy(locale)

  const renderDelta = (value: number, isPoints = false) =>
    isPoints ? (
      <>
        <span dir="ltr">
          {t.formatNumber(value, {
            maximumFractionDigits: 1,
            signDisplay: 'exceptZero',
          })}
        </span>{' '}
        <span>{copy.kpis.percentagePoints}</span>
      </>
    ) : (
      <span dir="ltr">
        {t.formatNumber(value / 100, {
          style: 'percent',
          maximumFractionDigits: 1,
          signDisplay: 'exceptZero',
        })}
      </span>
    )

  const items = [
    {
      key: 'orders',
      title: copy.kpis.totalOrders,
      value: t.formatNumber(kpis.totalOrders),
      delta: kpis.ordersChangePct,
      isPoints: false,
    },
    {
      key: 'aov',
      title: copy.kpis.avgOrderValue,
      value: t.formatMoney(kpis.avgOrderValue),
      delta: kpis.avgOrderValueChangePct,
      isPoints: false,
    },
    {
      key: 'customers',
      title: copy.kpis.buyingCustomers,
      value: t.formatNumber(kpis.buyingCustomers),
      delta: kpis.buyingCustomersChangePct,
      isPoints: false,
    },
    {
      key: 'fulfillment',
      title: copy.kpis.fulfillmentRate,
      value: t.formatNumber(kpis.fulfillmentRate / 100, {
        style: 'percent',
        maximumFractionDigits: 1,
      }),
      delta: kpis.fulfillmentChangePct,
      isPoints: true,
    },
  ]

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {copy.kpis.summaryTitle}
        </CardTitle>
      </CardHeader>
      <CardContent className="divide-y divide-border/70">
        {items.map((item) => {
          const delta = item.delta
          const color =
            delta === null || delta === 0
              ? 'secondary'
              : delta > 0
                ? 'success'
                : 'destructive'
          const Icon =
            delta === null || delta === 0
              ? IconMinus
              : delta > 0
                ? IconArrowUpRight
                : IconArrowDownRight

          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  {item.title}
                </span>
                <span className="text-base font-semibold tabular-nums">
                  {item.value}
                </span>
              </div>
              {delta !== null ? (
                <Badge
                  variant="secondary"
                  color={color}
                  className="shrink-0 gap-1"
                >
                  <Icon className="size-3" aria-hidden="true" />
                  {renderDelta(delta, item.isPoints)}
                </Badge>
              ) : (
                <span
                  aria-label={copy.kpis.noComparison}
                  className="text-xs text-muted-foreground"
                >
                  —
                </span>
              )}
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
