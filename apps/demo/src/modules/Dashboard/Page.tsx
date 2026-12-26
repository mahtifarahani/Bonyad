import { showModal } from '@bonyad/ravand/dialog'
import { PageLayout } from '@bonyad/ravand/layouts'
import { useCan } from '@bonyad/ravand/router'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader } from '@bonyad/ui/card'
import { Skeleton } from '@bonyad/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { IconPlus } from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { CreateOrderDialog } from '@/modules/Orders/components/CreateOrderDialog/CreateOrderDialog'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { dashboardQuery } from './api'
import { KpiGrid } from './components/KpiGrid/KpiGrid'
import { LowStockCard } from './components/LowStockCard/LowStockCard'
import { RecentOrdersCard } from './components/RecentOrdersCard/RecentOrdersCard'
import { RevenueChart } from './components/RevenueChart/RevenueChart'
import { StatusBreakdownChart } from './components/StatusBreakdownChart/StatusBreakdownChart'
import { WaitingQueue } from './components/WaitingQueue'
import { useDashboardCopy } from './messages'
import { DASHBOARD_RANGES } from './schemas'
import type { DashboardRange } from './types'

const route = getRouteApi('/(app)/dashboard/')

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, idx) => (
          <Skeleton key={idx} className="h-[74px] w-full rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-44" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[290px] w-full rounded-lg" />
          </CardContent>
        </Card>
        <div className="flex flex-col gap-4">
          <Card size="sm">
            <CardContent className="flex flex-col gap-3">
              {Array.from({ length: 4 }, (_, idx) => (
                <Skeleton key={idx} className="h-10 w-full rounded-md" />
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Skeleton className="h-[220px] w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_card, idx) => (
          <Card key={idx}>
            <CardHeader>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent className="gap-3">
              {Array.from({ length: 4 }, (_row, row) => (
                <Skeleton key={row} className="h-12 w-full rounded-md" />
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { locale } = useDemoLocale()
  const copy = useDashboardCopy(locale)
  const can = useCan()
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const range: DashboardRange = search.range ?? '6m'

  const setRange = (next: DashboardRange) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        range: next === '6m' ? undefined : next,
      }),
      replace: true,
    })

  const dashboard = useQuery({
    ...dashboardQuery(range, locale),
    placeholderData: keepPreviousData,
  })

  return (
    <PageLayout
      description={copy.description}
      actions={
        <>
          <ToggleGroup
            value={[range]}
            variant="outline"
            spacing={0}
            deselectable={false}
            aria-label={copy.rangeLabel}
            onValueChange={(values) => {
              const next = values[0]
              if (next === '30d' || next === '6m' || next === '12m') {
                setRange(next)
              }
            }}
          >
            {DASHBOARD_RANGES.map((value) => (
              <ToggleGroupItem key={value} value={value}>
                {copy.ranges[value]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {can('orders.write') && (
            <Button onClick={() => void showModal(CreateOrderDialog)}>
              <IconPlus data-icon="inline-start" aria-hidden="true" />
              {copy.quickOrder}
            </Button>
          )}
        </>
      }
    >
      {dashboard.isPending ? (
        <DashboardSkeleton />
      ) : dashboard.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {copy.error.title}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void dashboard.refetch()}
            >
              {copy.error.retry}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <WaitingQueue waiting={dashboard.data.waiting} />

          <div className="grid gap-4 xl:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
              <RevenueChart
                data={dashboard.data.revenueSeries}
                kpis={dashboard.data.kpis}
              />
              <RecentOrdersCard orders={dashboard.data.recentOrders} />
            </div>
            <div className="flex min-w-0 flex-col gap-4">
              <KpiGrid kpis={dashboard.data.kpis} />
              <StatusBreakdownChart data={dashboard.data.statusBreakdown} />
              <LowStockCard products={dashboard.data.lowStockProducts} />
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  )
}
