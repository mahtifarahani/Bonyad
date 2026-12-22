import { useRavandStrings } from '@bonyad/ravand/app'
import { PageLayout } from '@bonyad/ravand/layouts'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Progress } from '@bonyad/ui/progress'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  IconBan,
  IconChartPie,
  IconDownload,
  IconReceipt,
  IconRepeat,
} from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { reportsQuery } from './api'
import { CategoryChart } from './components/CategoryChart/CategoryChart'
import { useReportsCopy } from './messages'
import type { CustomerTier, ReportsData } from './types'

const TIER_VARIANTS = {
  vip: 'default',
  regular: 'secondary',
  new: 'outline',
} as const satisfies Record<CustomerTier, 'default' | 'secondary' | 'outline'>

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function downloadReportsCsv(
  data: ReportsData,
  copy: ReturnType<typeof useReportsCopy>,
) {
  const lines: string[][] = [
    [copy.csv.section, copy.csv.metric, copy.csv.value, copy.csv.secondary],
    [
      'summary',
      copy.summary.avgOrderValue,
      String(data.summary.avgOrderValue),
      '',
    ],
    [
      'summary',
      copy.summary.repeatCustomerRate,
      `${data.summary.repeatCustomerRate}%`,
      '',
    ],
    [
      'summary',
      copy.summary.grossMarginPct,
      `${data.summary.grossMarginPct}%`,
      '',
    ],
    [
      'summary',
      copy.summary.cancelledRate,
      `${data.summary.cancelledRate}%`,
      '',
    ],
    ...data.categoryPerformance.map((item) => [
      'category',
      copy.categories[item.category],
      String(item.revenue),
      `units=${item.units}; margin=${item.marginPct}%`,
    ]),
    ...data.tierBreakdown.map((item) => [
      'tier',
      copy.tiers[item.tier],
      String(item.totalSpent),
      `customers=${item.count}`,
    ]),
  ]

  const csv = `\uFEFF${lines.map((row) => row.map(escapeCsvCell).join(',')).join('\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = copy.csv.filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function ReportsSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, idx) => (
          <Card key={idx} size="sm">
            <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-9 rounded-lg" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[280px] w-full rounded-lg" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent className="gap-4">
            {Array.from({ length: 3 }, (_, idx) => (
              <Skeleton key={idx} className="h-14 w-full rounded-md" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export function ReportsPage() {
  const { locale } = useDemoLocale()
  const t = useRavandStrings()
  const copy = useReportsCopy(locale)
  const reports = useQuery(reportsQuery())

  const summaryItems = reports.data
    ? [
        {
          key: 'aov',
          title: copy.summary.avgOrderValue,
          value: t.formatMoney(reports.data.summary.avgOrderValue),
          icon: IconReceipt,
          tone: 'default' as const,
        },
        {
          key: 'repeat',
          title: copy.summary.repeatCustomerRate,
          value: t.formatNumber(reports.data.summary.repeatCustomerRate / 100, {
            style: 'percent',
            maximumFractionDigits: 1,
          }),
          icon: IconRepeat,
          tone: 'default' as const,
        },
        {
          key: 'margin',
          title: copy.summary.grossMarginPct,
          value: t.formatNumber(reports.data.summary.grossMarginPct / 100, {
            style: 'percent',
            maximumFractionDigits: 1,
          }),
          icon: IconChartPie,
          tone: 'default' as const,
        },
        {
          key: 'cancelled',
          title: copy.summary.cancelledRate,
          value: t.formatNumber(reports.data.summary.cancelledRate / 100, {
            style: 'percent',
            maximumFractionDigits: 1,
          }),
          icon: IconBan,
          tone: 'destructive' as const,
        },
      ]
    : []

  const totalTierSpend =
    reports.data?.tierBreakdown.reduce(
      (sum, item) => sum + item.totalSpent,
      0,
    ) ?? 0

  return (
    <PageLayout
      description={copy.description}
      actions={
        <Button
          variant="outline"
          disabled={!reports.data}
          onClick={() => {
            if (reports.data) downloadReportsCsv(reports.data, copy)
          }}
        >
          <IconDownload data-icon="inline-start" aria-hidden="true" />
          {copy.exportCsv}
        </Button>
      }
    >
      {reports.isPending ? (
        <ReportsSkeleton />
      ) : reports.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {copy.error.title}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void reports.refetch()}
            >
              {copy.error.retry}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {summaryItems.map((item) => {
              const Icon = item.icon
              return (
                <Card key={item.key} size="sm">
                  <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {item.title}
                    </CardTitle>
                    <span
                      aria-hidden="true"
                      className={
                        item.tone === 'destructive'
                          ? 'flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive'
                          : 'flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary'
                      }
                    >
                      <Icon className="size-4" />
                    </span>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold tracking-tight">
                      {item.value}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="grid gap-4 xl:grid-cols-3">
            <CategoryChart
              data={reports.data.categoryPerformance}
              className="xl:col-span-2"
            />

            <Card>
              <CardHeader>
                <CardTitle>{copy.tierCard.title}</CardTitle>
                <CardDescription>{copy.tierCard.description}</CardDescription>
              </CardHeader>
              <CardContent className="gap-5">
                {reports.data.tierBreakdown.map((item) => {
                  const sharePct =
                    totalTierSpend > 0
                      ? Math.round((item.totalSpent / totalTierSpend) * 100)
                      : 0
                  const tierLabel = copy.tiers[item.tier]

                  return (
                    <div key={item.tier} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant={TIER_VARIANTS[item.tier]}>
                            {tierLabel}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {t.formatNumber(item.count)}{' '}
                            {copy.tierCard.customersUnit}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                          {t.formatNumber(sharePct / 100, { style: 'percent' })}
                        </span>
                      </div>
                      <Progress
                        value={sharePct}
                        aria-label={copy.tierCard.progressLabel(tierLabel)}
                      />
                      <span className="text-sm font-semibold">
                        {t.formatMoney(item.totalSpent)}
                      </span>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </PageLayout>
  )
}
