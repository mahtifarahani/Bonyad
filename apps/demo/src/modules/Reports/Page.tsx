import { useRavandStrings } from '@bonyad/ravand/app'
import { PageLayout } from '@bonyad/ravand/layouts'
import { formatDateRange, parseDateRange } from '@bonyad/ravand/table'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader } from '@bonyad/ui/card'
import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import { Skeleton } from '@bonyad/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import {
  IconArrowDownRight,
  IconArrowUpRight,
  IconDownload,
  IconMinus,
} from '@tabler/icons-react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { reportsQuery } from './api'
import { CategoryBreakdownTable } from './components/CategoryBreakdownTable'
import { MetricTrendChart } from './components/MetricTrendChart'
import { RankedBarsCard } from './components/RankedBarsCard'
import { useReportsCopy } from './messages'
import {
  REPORT_PRESETS,
  type ReportMetric,
  type ReportPreset,
  type ReportRankBy,
} from './schemas'
import type { ReportsData } from './types'

const route = getRouteApi('/(app)/reports/')

function escapeCsvCell(value: string | number): string {
  const str = String(value)
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

function downloadReportsCsv(
  data: ReportsData,
  locale: 'fa' | 'en',
  copy: ReturnType<typeof useReportsCopy>,
) {
  const lines: string[][] = [
    [copy.csv.section, copy.csv.name, copy.csv.primary, copy.csv.secondary],
    ['summary', copy.metrics.revenue, String(data.summary.revenue), ''],
    ['summary', copy.metrics.orders, String(data.summary.orders), ''],
    ['summary', copy.metrics.avgOrder, String(data.summary.avgOrderValue), ''],
    [
      'summary',
      copy.metrics.cancelled,
      `${data.summary.cancelledRate}%`,
      `count=${data.summary.cancelledCount}`,
    ],
    ...data.categoryBreakdown.map((item) => [
      'category',
      copy.categories[item.category],
      String(item.revenue),
      `units=${item.units}; orders=${item.ordersCount}; share=${item.sharePct}%`,
    ]),
    ...data.topProducts.map((item) => [
      'product',
      locale === 'en' ? item.nameEn : item.name,
      String(item.revenue),
      `sku=${item.sku}; units=${item.units}`,
    ]),
    ...data.topCities.map((item) => [
      'city',
      locale === 'en' ? item.cityEn : item.city,
      String(item.revenue),
      `orders=${item.orders}`,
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
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, idx) => (
          <Skeleton key={idx} className="h-[104px] w-full rounded-xl" />
        ))}
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[280px] w-full rounded-lg" />
        </CardContent>
      </Card>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardContent className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, idx) => (
              <Skeleton key={idx} className="h-10 w-full rounded-md" />
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-4">
            {Array.from({ length: 5 }, (_, idx) => (
              <Skeleton key={idx} className="h-10 w-full rounded-md" />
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
  const search = route.useSearch()
  const navigate = route.useNavigate()

  const activeMetric: ReportMetric = search.metric ?? 'revenue'
  const activeRankBy: ReportRankBy = search.rankBy ?? 'products'
  const parsedRange = parseDateRange(search.range)
  const activePreset: ReportPreset | undefined = parsedRange
    ? undefined
    : (search.preset ?? '6m')

  const reports = useQuery({
    ...reportsQuery(search, locale),
    placeholderData: keepPreviousData,
  })

  const setPreset = (preset: ReportPreset) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        preset: preset === '6m' ? undefined : preset,
        range: undefined,
      }),
      replace: true,
    })

  const setCustomRange = (range: { from: string; to?: string } | null) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        range: formatDateRange(range),
        preset: range ? undefined : previous.preset,
      }),
      replace: true,
    })

  const setMetric = (metric: ReportMetric) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        metric: metric === 'revenue' ? undefined : metric,
      }),
      replace: true,
    })

  const setRankBy = (rankBy: ReportRankBy) =>
    void navigate({
      search: (previous) => ({
        ...previous,
        rankBy: rankBy === 'products' ? undefined : rankBy,
      }),
      replace: true,
    })

  const metricButtons = reports.data
    ? [
        {
          key: 'revenue' as const,
          label: copy.metrics.revenue,
          value: t.formatMoney(reports.data.summary.revenue),
          delta: reports.data.summary.revenueChangePct,
          invertColor: false,
          isPoints: false,
        },
        {
          key: 'orders' as const,
          label: copy.metrics.orders,
          value: t.formatNumber(reports.data.summary.orders),
          delta: reports.data.summary.ordersChangePct,
          invertColor: false,
          isPoints: false,
        },
        {
          key: 'avgOrder' as const,
          label: copy.metrics.avgOrder,
          value: t.formatMoney(reports.data.summary.avgOrderValue),
          delta: reports.data.summary.avgOrderValueChangePct,
          invertColor: false,
          isPoints: false,
        },
        {
          key: 'cancelled' as const,
          label: copy.metrics.cancelled,
          value: t.formatNumber(reports.data.summary.cancelledRate / 100, {
            style: 'percent',
            maximumFractionDigits: 1,
          }),
          delta: reports.data.summary.cancelledRateChangePct,
          invertColor: true,
          isPoints: true,
        },
      ]
    : []

  const periodLabel = reports.data
    ? t.dateRangeLabel(
        t.formatDate(reports.data.period.from),
        t.formatDate(reports.data.period.to),
      )
    : ''

  return (
    <PageLayout
      description={copy.description}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            value={activePreset ? [activePreset] : []}
            variant="outline"
            spacing={0}
            deselectable={false}
            aria-label={copy.presetLabel}
            onValueChange={(values) => {
              const next = values[0]
              if (
                next === '30d' ||
                next === '90d' ||
                next === '6m' ||
                next === '12m'
              ) {
                setPreset(next)
              }
            }}
          >
            {REPORT_PRESETS.map((preset) => (
              <ToggleGroupItem key={preset} value={preset}>
                {copy.presets[preset]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <DateRangePicker
            aria-label={copy.dateRangeLabel}
            placeholder={copy.dateRangePlaceholder}
            value={parsedRange ?? null}
            onValueChange={setCustomRange}
            clearable
          />

          <Button
            variant="outline"
            disabled={!reports.data}
            onClick={() => {
              if (reports.data) downloadReportsCsv(reports.data, locale, copy)
            }}
          >
            <IconDownload data-icon="inline-start" aria-hidden="true" />
            {copy.exportCsv}
          </Button>
        </div>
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
          <fieldset className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <legend className="sr-only">{copy.metricsGroupLabel}</legend>
            {metricButtons.map((item) => {
              const selected = activeMetric === item.key
              const delta = item.delta
              const isGood =
                delta !== null && (item.invertColor ? delta < 0 : delta > 0)
              const isBad =
                delta !== null && (item.invertColor ? delta > 0 : delta < 0)
              const deltaColor = isGood
                ? 'success'
                : isBad
                  ? 'destructive'
                  : 'secondary'
              const DeltaIcon =
                delta === null || delta === 0
                  ? IconMinus
                  : delta > 0
                    ? IconArrowUpRight
                    : IconArrowDownRight

              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setMetric(item.key)}
                  className={cn(
                    'flex flex-col items-start gap-2 rounded-xl border p-4 text-start transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    selected
                      ? 'border-primary bg-primary/5 ring-1 ring-primary/20'
                      : 'border-border bg-card hover:bg-muted/50',
                  )}
                >
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.label}
                  </span>
                  <span className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
                    {item.value}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    {delta !== null ? (
                      <>
                        <Badge
                          variant="secondary"
                          color={deltaColor}
                          className="gap-1"
                        >
                          <DeltaIcon className="size-3" aria-hidden />
                          {item.isPoints ? (
                            <>
                              <span dir="ltr">
                                {t.formatNumber(delta, {
                                  maximumFractionDigits: 1,
                                  signDisplay: 'exceptZero',
                                })}
                              </span>{' '}
                              <span>{copy.percentagePoints}</span>
                            </>
                          ) : (
                            <span dir="ltr">
                              {t.formatNumber(delta / 100, {
                                style: 'percent',
                                maximumFractionDigits: 1,
                                signDisplay: 'exceptZero',
                              })}
                            </span>
                          )}
                        </Badge>
                        <span>{copy.vsPrevious}</span>
                      </>
                    ) : (
                      <span>{copy.noComparison}</span>
                    )}
                  </div>
                </button>
              )
            })}
          </fieldset>

          <MetricTrendChart
            data={reports.data.series}
            metric={activeMetric}
            periodLabel={periodLabel}
          />

          <div className="grid gap-4 xl:grid-cols-3">
            <CategoryBreakdownTable
              data={reports.data.categoryBreakdown}
              className="min-w-0 xl:col-span-2"
            />
            <RankedBarsCard
              rankBy={activeRankBy}
              onRankByChange={setRankBy}
              topProducts={reports.data.topProducts}
              topCities={reports.data.topCities}
              className="min-w-0"
            />
          </div>
        </div>
      )}
    </PageLayout>
  )
}
