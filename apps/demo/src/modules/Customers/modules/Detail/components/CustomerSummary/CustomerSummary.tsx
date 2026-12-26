import { useMemo } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { useLocale } from '@bonyad/ui/locale'
import { Badge } from '@bonyad/ui/badge'
import { Button, buttonVariants } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  Chart,
  type ChartConfig,
  ChartContainer,
  ChartTooltipContent,
} from '@bonyad/ui/chart'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  IconArrowLeft,
  IconArrowRight,
  IconCake,
  IconCalendar,
  IconCrown,
  IconMail,
  IconMapPin,
  IconPhone,
} from '@tabler/icons-react'
import { barY, defineChart } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import {
  type CustomerOrder,
  customerOrdersQuery,
  customerQuery,
} from '../../../../api'
import {
  CUSTOMER_ORDER_STATUS_COLORS,
  CUSTOMER_ORDER_STATUS_LABELS,
  CUSTOMER_TIER_LABELS_BY_LOCALE,
  CUSTOMER_TIER_VARIANTS,
} from '../../../../constants'
import { customerCity, customerNotes, customerText } from '../../../../messages'

const route = getRouteApi('/(app)/customers/$id/')

interface SpendChartProps {
  orders: CustomerOrder[]
}

function CustomerSpendChart({ orders }: SpendChartProps) {
  const { locale, dir } = useDemoLocale()
  const strings = useRavandStrings()
  const t = customerText(locale)

  const rows = useMemo(
    () =>
      orders
        .filter((order) => order.status !== 'cancelled')
        .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(-8)
        .map((order) => ({
          code: order.code,
          label: strings.formatDate(order.createdAt, {
            day: 'numeric',
            month: 'short',
          }),
          total: order.total,
        })),
    [orders, strings],
  )

  const config = useMemo<ChartConfig>(
    () => ({
      total: {
        label: t.spendSeries,
        color: 'var(--chart-1)',
      },
    }),
    [t.spendSeries],
  )

  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(rows, {
            x: 'code',
            y: 'total',
            fill: 'var(--color-total)',
            radius: { end: 4 },
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand<string>().padding(0.32),
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (value) =>
                  rows.find((row) => row.code === value)?.label ??
                  String(value),
              },
            },
          },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (value) => {
                  const millions = Number(value) / 1_000_000
                  return `${strings.formatNumber(millions, { maximumFractionDigits: 1 })}${t.millionSuffix}`
                },
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip,
      }),
    [rows, strings, t.millionSuffix],
  )

  if (rows.length < 2) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.spendOverTime}</CardTitle>
        <CardDescription>{t.spendOverTimeDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config}>
          <Chart
            definition={definition}
            ariaLabel={t.spendChartAria}
            height={210}
            renderTooltipBody={({ points }) => {
              const point = points[0]
              if (!point) return null
              return (
                <ChartTooltipContent
                  dir={dir}
                  title={`${point.datum.code} · ${point.datum.label}`}
                  rows={[
                    {
                      label: t.spendSeries,
                      value: strings.formatMoney(point.datum.total),
                      color: 'var(--color-total)',
                    },
                  ]}
                />
              )
            }}
          />
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

/** The overview tab: tier tags & quick contact actions, lifetime stats, spend chart, recent orders and notes. */
export function CustomerSummary() {
  const { id } = route.useParams()
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  const orders = useQuery(customerOrdersQuery(id))
  const { locale, isRtl } = useDemoLocale()
  const t = customerText(locale)
  const strings = useRavandStrings()
  const { formatDigits } = useLocale()
  const notes = customerNotes(customer, locale)
  const ArrowIcon = isRtl ? IconArrowLeft : IconArrowRight

  const validOrders = (orders.data ?? []).filter(
    (order) => order.status !== 'cancelled',
  )
  const avgOrderValue =
    validOrders.length > 0
      ? Math.round(
          validOrders.reduce((sum, order) => sum + order.total, 0) /
            validOrders.length,
        )
      : customer.ordersCount > 0
        ? Math.round(customer.totalSpent / customer.ordersCount)
        : 0
  const lastOrderDate = orders.data?.[0]?.createdAt
  const recentOrders = (orders.data ?? []).slice(0, 5)
  const telHref = `tel:${customer.phone.replace(/\s+/g, '')}`

  const metrics = [
    {
      label: t.totalSpent,
      value: strings.formatMoney(customer.totalSpent),
    },
    {
      label: t.ordersCount,
      value: strings.formatNumber(customer.ordersCount),
    },
    {
      label: t.avgOrderValue,
      value: strings.formatMoney(avgOrderValue),
    },
    {
      label: t.lastOrder,
      value: lastOrderDate ? strings.formatDate(lastOrderDate) : t.noLastOrder,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={CUSTOMER_TIER_VARIANTS[customer.tier]}>
            {customer.tier === 'vip' && (
              <IconCrown className="size-3.5" aria-hidden />
            )}
            {CUSTOMER_TIER_LABELS_BY_LOCALE[locale][customer.tier]}
          </Badge>
          <Badge
            variant="secondary"
            color={customer.active ? 'success' : 'secondary'}
          >
            {customer.active ? t.activeBadge : t.inactiveBadge}
          </Badge>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <IconCalendar className="size-3.5" aria-hidden />
            {t.memberSince} {strings.formatDate(customer.joinedAt)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`mailto:${customer.email}`}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <IconMail data-icon="inline-start" aria-hidden />
            {t.sendEmail}
          </a>
          <a
            href={telHref}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <IconPhone data-icon="inline-start" aria-hidden />
            {t.callPhone}
          </a>
        </div>
      </div>

      <Card size="sm">
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:divide-x lg:divide-border">
            {metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={
                  idx > 0
                    ? 'flex flex-col gap-1 lg:ps-4'
                    : 'flex flex-col gap-1'
                }
              >
                <dt className="text-xs text-muted-foreground">
                  {metric.label}
                </dt>
                <dd className="text-base font-semibold tabular-nums sm:text-lg">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          {orders.isPending ? (
            <Card>
              <CardHeader>
                <Skeleton className="h-5 w-36" />
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {Array.from({ length: 3 }, (_, idx) => (
                  <Skeleton key={idx} className="h-12 w-full rounded-md" />
                ))}
              </CardContent>
            </Card>
          ) : orders.isError ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-3 py-8 text-center">
                <p className="text-sm text-destructive">{t.ordersLoadError}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void orders.refetch()}
                >
                  {t.retry}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <CustomerSpendChart orders={orders.data} />

              <Card>
                <CardHeader>
                  <CardTitle>{t.recentOrders}</CardTitle>
                  <CardAction>
                    <Link
                      to="/customers/$id/orders"
                      params={{ id: customer.id }}
                      className={buttonVariants({
                        variant: 'ghost',
                        size: 'sm',
                      })}
                    >
                      {t.viewAllOrders}
                      <ArrowIcon data-icon="inline-end" aria-hidden />
                    </Link>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  {recentOrders.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">
                      {t.noOrders}
                    </p>
                  ) : (
                    <div className="divide-y divide-border/70">
                      {recentOrders.map((order) => {
                        const statusColor =
                          CUSTOMER_ORDER_STATUS_COLORS[
                            order.status as keyof typeof CUSTOMER_ORDER_STATUS_COLORS
                          ]
                        return (
                          <Link
                            key={order.id}
                            to="/orders/$id"
                            params={{ id: order.id }}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-md px-2 py-3 transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                dir="ltr"
                                className="font-mono text-sm font-medium"
                              >
                                {order.code}
                              </span>
                              <Badge variant="secondary" color={statusColor}>
                                {CUSTOMER_ORDER_STATUS_LABELS[locale][
                                  order.status
                                ] ?? order.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="text-xs text-muted-foreground">
                                {strings.formatDate(order.createdAt)}
                              </span>
                              <span className="font-semibold tabular-nums">
                                {strings.formatMoney(order.total)}
                              </span>
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.contact}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3 text-sm">
                <li className="flex items-center gap-2.5">
                  <IconMail
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <a
                    href={`mailto:${customer.email}`}
                    dir="ltr"
                    className="truncate underline-offset-4 hover:underline"
                  >
                    {customer.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <IconPhone
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <a
                    href={telHref}
                    dir="ltr"
                    className="underline-offset-4 hover:underline"
                  >
                    {formatDigits(customer.phone)}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <IconMapPin
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span>{customerCity(customer, locale)}</span>
                </li>
                {customer.birthDate && (
                  <li className="flex items-center gap-2.5">
                    <IconCake
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                    <span>
                      <span className="sr-only">{t.birthDate}: </span>
                      {strings.formatDate(customer.birthDate)}
                    </span>
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.notes}</CardTitle>
            </CardHeader>
            <CardContent>
              <p
                className={
                  notes
                    ? 'text-sm leading-relaxed'
                    : 'text-sm text-muted-foreground'
                }
              >
                {notes || t.noNotes}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
