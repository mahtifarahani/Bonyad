import type { SessionMetrics } from '../../shared/protocol.ts'

import { useMemo } from 'react'
import { Badge } from '@bonyad/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Chart } from '@bonyad/ui/chart'
import {
  IconCircleCheck,
  IconClock,
  IconCoin,
  IconCpu,
  IconMessage,
} from '@tabler/icons-react'
import { barX, barY, defineChart, dot, ruleY, text } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { useNavigate } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { formatNumber } from '@/lib/intl'

import { ChartBody, ChartCard, ChartTip } from './charts'
import {
  compact,
  date,
  formatCostLocal,
  formatClock,
  number,
  overviewKpis,
  percent,
  recurringErrors,
  shortDate,
  TOKEN_SESSION_LIMIT,
  tokensPerSession,
  toolMix,
  ttfpSeries,
} from './format'
import { kpiLabels } from './summary'
import { tx } from '@/lib/i18n'

function Kpi({
  testId,
  label,
  value,
  unit,
  sub,
  icon: KpiIcon,
}: {
  testId: string
  label: string
  value: string
  unit?: string
  sub: string
  icon: typeof IconClock
}) {
  const none = value === '—'
  return (
    <Card size="sm" data-testid={testId} className="min-w-0 justify-between">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="truncate text-xs font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
        >
          <KpiIcon className="size-4" />
        </span>
      </CardHeader>
      <CardContent className="gap-1">
        <div
          className={cn(
            'text-2xl font-bold tracking-tight tabular-nums',
            none ? 'text-muted-foreground' : 'text-foreground',
          )}
        >
          {value}
          {unit && !none && (
            <span className="ms-1 text-sm font-normal text-muted-foreground">
              {unit}
            </span>
          )}
        </div>
        <p className="min-h-[18px] truncate text-xs text-muted-foreground">
          {sub}
        </p>
      </CardContent>
    </Card>
  )
}

export const KPI_GRID =
  'grid gap-4 @min-[520px]:grid-cols-2 @min-[820px]:grid-cols-3 @min-[1100px]:grid-cols-5'
export const ROW_GRID =
  'grid gap-4 @min-[880px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]'

export default function MetricsOverview({
  sessions,
}: {
  sessions: SessionMetrics[]
}) {
  const navigate = useNavigate()
  const k = useMemo(() => overviewKpis(sessions), [sessions])
  const series = useMemo(() => ttfpSeries(sessions), [sessions])
  const mix = useMemo(
    () => toolMix(sessions.flatMap((s) => s.turns)),
    [sessions],
  )
  const bars = useMemo(() => tokensPerSession(sessions), [sessions])
  const recurring = useMemo(() => recurringErrors(sessions), [sessions])
  const maxMinutes = Math.max(0, ...series.points.map((p) => p.ms)) / 60000
  const minuteStep =
    [1, 2, 5, 10, 15, 30, 60].find((s) => maxMinutes / s <= 4) ?? 120
  const minuteTicks = useMemo(
    () =>
      Array.from(
        { length: Math.max(1, Math.ceil(maxMinutes / minuteStep)) + 1 },
        (_, i) => i * minuteStep,
      ),
    [maxMinutes, minuteStep],
  )
  const open = (id: string) =>
    navigate({ to: `/metrics/${encodeURIComponent(id)}` })
  const mixHeight = Math.max(120, mix.length * 28 + 8)
  const cut =
    bars.length === TOKEN_SESSION_LIMIT && sessions.length > TOKEN_SESSION_LIMIT

  const ttfpDef = useMemo(() => {
    const approvedPoints = series.points.filter((p) => p.approved)
    const unapprovedPoints = series.points.filter((p) => !p.approved)
    const yMax = Math.max(minuteTicks.at(-1)! * 60000, k.ttfpMedianMs ?? 0)
    return defineChart({
      marks: [
        ...(k.ttfpMedianMs !== null
          ? [
              ruleY([k.ttfpMedianMs], {
                id: 'ttfp-median',
                stroke: 'var(--muted-foreground)',
                strokeDasharray: '4 4',
              }),
            ]
          : []),
        dot(approvedPoints, {
          id: 'ttfp-approved',
          x: 'at',
          y: 'ms',
          key: 'id',
          r: 4.5,
          fill: 'var(--chart-1)',
          stroke: 'var(--card)',
          strokeWidth: 2,
        }),
        dot(unapprovedPoints, {
          id: 'ttfp-unapproved',
          x: 'at',
          y: 'ms',
          key: 'id',
          r: 4.5,
          fill: 'var(--card)',
          stroke: 'var(--muted-foreground)',
          strokeWidth: 1.75,
        }),
      ],
      scales: {
        x: {
          scale: () => scaleLinear().domain(series.domain),
          axis: {
            line: false,
            ticks: {
              size: 0,
              count: 5,
              format: (v) => shortDate(Number(v)),
            },
          },
        },
        y: {
          scale: () => scaleLinear().domain([0, yMax]),
          grid: true,
          axis: {
            line: false,
            ticks: {
              size: 0,
              values: minuteTicks.map((m) => m * 60000),
              format: (ms) => formatNumber(Math.round(Number(ms) / 60000)),
            },
          },
        },
      },
      tooltip: { use: tooltip, sticky: false },
    })
  }, [series, minuteTicks, k.ttfpMedianMs])

  const mixDef = useMemo(() => {
    const maxCount = Math.max(1, ...mix.map((m) => m.count))
    return defineChart({
      marks: [
        barX(mix, {
          id: 'tool-mix',
          x: 'count',
          y: 'label',
          key: 'kind',
          fill: 'var(--chart-1)',
          radius: { end: 5 },
          maxThickness: 16,
        }),
        text(mix, {
          id: 'tool-mix-labels',
          x: 'count',
          y: 'label',
          key: 'kind',
          text: (m) => `${percent(m.share)}  ${formatNumber(m.count)}`,
          dx: 8,
          anchor: 'start',
          fill: 'var(--muted-foreground)',
          fontSize: 12,
        }),
      ],
      scales: {
        x: {
          scale: () => scaleLinear().domain([0, maxCount]),
          axis: false,
        },
        y: {
          scale: () =>
            scaleBand<string>()
              .domain(mix.map((m) => m.label))
              .padding(0.25),
          axis: { line: false, ticks: { size: 0 } },
        },
      },
      margin: { top: 4, right: 80, bottom: 4 },
    })
  }, [mix])

  const tokensDef = useMemo(
    () =>
      defineChart({
        marks: [
          barY(bars, {
            id: 'tokens',
            x: 'id',
            y: 'input',
            key: 'id',
            fill: 'var(--chart-2)',
            radius: { end: 5 },
            maxThickness: 24,
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand<string>().padding(0.2),
            axis: {
              line: false,
              ticks: {
                size: 0,
                format: (id) =>
                  shortDate(bars.find((b) => b.id === String(id))?.at ?? 0),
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
                format: (v) => compact(Number(v)),
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip: { use: tooltip, sticky: false },
      }),
    [bars],
  )

  const ttfpLabel = tx(
    `زمان تا اولین پیش‌نمایش سالم برای ${number(series.points.length)} جلسه؛ میانه ${formatClock(k.ttfpMedianMs)}`,
    `Time to first healthy preview for ${number(series.points.length)} sessions; median ${formatClock(k.ttfpMedianMs)}`,
  )
  const mixLabel = mix
    .slice(0, 3)
    .map((m) => `${m.label} ${number(m.count)}`)
    .join(tx('، ', ', '))
  const tokensLabel = tx(
    `توکن ورودی برای ${number(bars.length)} جلسه`,
    `Input tokens for ${number(bars.length)} sessions`,
  )

  return (
    <div className="flex flex-col gap-6">
      <div data-testid="metrics-kpis" className={KPI_GRID}>
        <Kpi
          testId="metrics-kpi-ttfp"
          label={kpiLabels.ttfp}
          icon={IconClock}
          value={formatClock(k.ttfpMedianMs)}
          sub={
            k.ttfpCount
              ? tx(
                  `میانهٔ ${number(k.ttfpCount)} جلسه`,
                  `Median of ${number(k.ttfpCount)} sessions`,
                )
              : tx(
                  'هنوز پیش‌نمایش سالمی ثبت نشده است.',
                  'No healthy preview recorded yet.',
                )
          }
        />
        <Kpi
          testId="metrics-kpi-messages"
          label={kpiLabels.messages}
          icon={IconMessage}
          value={
            k.messagesMedian === null ? '—' : formatNumber(k.messagesMedian, 1)
          }
          unit={tx('پیام', 'Message')}
          sub={
            k.approved
              ? tx(
                  `میانهٔ ${number(k.approved)} جلسهٔ تأییدشده`,
                  `Median of ${number(k.approved)} approved sessions`,
                )
              : tx('هنوز جلسه‌ای تأیید نشده است.', 'No session approved yet.')
          }
        />
        <Kpi
          testId="metrics-kpi-approval"
          label={kpiLabels.approval}
          icon={IconCircleCheck}
          value={percent(k.approvalRate)}
          sub={tx(
            `${number(k.approved)} از ${number(k.started)} جلسهٔ شروع‌شده`,
            `${number(k.approved)} of ${number(k.started)} started sessions`,
          )}
        />
        <Kpi
          testId="metrics-kpi-tokens"
          label={kpiLabels.tokens}
          icon={IconCpu}
          value={compact(k.inputTokens)}
          sub={tx(
            `خروجی: ${compact(k.outputTokens)}`,
            `Output: ${compact(k.outputTokens)}`,
          )}
        />
        <Kpi
          testId="metrics-kpi-cost"
          label={kpiLabels.cost}
          icon={IconCoin}
          value={formatCostLocal(k.cost)}
          sub={
            k.costCount === 0
              ? tx(
                  'هزینه از سرویس گزارش نشده است.',
                  'The service did not report a cost.',
                )
              : k.costCount < k.sessions
                ? tx(
                    `از ${number(k.costCount)} جلسه`,
                    `From ${number(k.costCount)} sessions`,
                  )
                : tx('مجموع همهٔ جلسه‌ها', 'Total of all sessions')
          }
        />
      </div>

      <div className={ROW_GRID}>
        <ChartCard
          testId="metrics-chart-ttfp"
          title={tx(
            'زمان تا اولین پیش‌نمایش سالم در هر جلسه',
            'Time to first healthy preview per session',
          )}
          subtitle={tx(
            'دقیقه؛ هر نقطه یک جلسه است.',
            'minutes; each dot is one session.',
          )}
          legend={[
            { kind: 'dot', label: tx('تأییدشده', 'Approved') },
            { kind: 'hollow', label: tx('تأییدنشده', 'Not approved') },
            { kind: 'dashed', label: tx('میانه', 'Median') },
          ]}
        >
          <ChartBody
            height={240}
            empty={
              series.points.length
                ? undefined
                : tx(
                    'هنوز پیش‌نمایش سالمی ثبت نشده است.',
                    'No healthy preview recorded yet.',
                  )
            }
            label={ttfpLabel}
          >
            <Chart
              definition={ttfpDef}
              ariaLabel={ttfpLabel}
              height={240}
              onSelect={(point) => {
                if (point) open(point.datum.id)
              }}
              onRender={({ svg }) => {
                for (const el of svg.querySelectorAll(
                  'g[data-ts-key="ttfp-approved"] > circle, g[data-ts-key="ttfp-unapproved"] > circle',
                )) {
                  el.setAttribute('data-point', '')
                  ;(el as SVGElement).style.cursor = 'pointer'
                }
              }}
              renderTooltipBody={({ points }) => {
                const p = points[0]?.datum
                if (!p) return null
                return (
                  <ChartTip
                    title={date(p.at)}
                    rows={[
                      [
                        tx('زمان تا پیش‌نمایش', 'Time to preview'),
                        formatClock(p.ms),
                      ],
                      [
                        tx('پیام‌های کاربر', 'User messages'),
                        number(p.userMessages),
                      ],
                      [
                        tx('وضعیت', 'Status'),
                        p.approved
                          ? tx('تأییدشده', 'Approved')
                          : tx('تأییدنشده', 'Not approved'),
                      ],
                    ]}
                  />
                )
              }}
            />
          </ChartBody>
          {series.missing > 0 && (
            <p className="text-xs text-muted-foreground">
              {tx(
                `${number(series.missing)} جلسه بدون پیش‌نمایش سالم رسم نشده است.`,
                `${number(series.missing)} sessions without a healthy preview are not drawn.`,
              )}
            </p>
          )}
        </ChartCard>

        <ChartCard
          testId="metrics-chart-tools"
          title={tx('ترکیب ابزارها', 'Tool mix')}
          subtitle={tx(
            'تعداد فراخوانی در همهٔ نوبت‌ها، نه زمان',
            'Call count across all turns, not time',
          )}
        >
          <ChartBody
            height={mixHeight}
            empty={
              mix.length
                ? undefined
                : tx('هنوز ابزاری فراخوانی نشده است.', 'No tools called yet.')
            }
            label={mixLabel}
          >
            <Chart
              definition={mixDef}
              ariaLabel={mixLabel || tx('ترکیب ابزارها', 'Tool mix')}
              height={mixHeight}
            />
          </ChartBody>
        </ChartCard>
      </div>

      <div className={ROW_GRID}>
        <ChartCard
          testId="metrics-chart-tokens"
          title={tx('توکن ورودی در هر جلسه', 'Input tokens per session')}
          subtitle={
            cut
              ? `${number(bars.length)} جلسهٔ آخر`
              : tx('هر ستون یک جلسه است.', 'Each column is one session.')
          }
        >
          <ChartBody
            height={200}
            empty={
              bars.length
                ? undefined
                : tx('هنوز توکنی ثبت نشده است.', 'No tokens recorded yet.')
            }
            label={tokensLabel}
          >
            <Chart
              definition={tokensDef}
              ariaLabel={tokensLabel}
              height={200}
              onSelect={(point) => {
                if (point) open(point.datum.id)
              }}
              onRender={({ svg }) => {
                for (const el of svg.querySelectorAll(
                  'g[data-ts-key="tokens"] > *',
                )) {
                  ;(el as SVGElement).style.cursor = 'pointer'
                }
              }}
              renderTooltipBody={({ points }) => {
                const p = points[0]?.datum
                if (!p) return null
                return (
                  <ChartTip
                    title={date(p.at)}
                    rows={[
                      [tx('ورودی', 'Input'), number(p.input)],
                      [tx('خروجی', 'Output'), number(p.output)],
                    ]}
                  />
                )
              }}
            />
          </ChartBody>
        </ChartCard>

        <Card data-testid="metrics-errors-recurring" className="min-w-0">
          <CardHeader className="gap-1">
            <h2
              data-slot="card-title"
              className="font-heading text-[15px] leading-snug font-semibold text-foreground"
            >
              {tx('خطاهای تکراری', 'Recurring errors')}
            </h2>
            <CardDescription>
              {tx(
                'خطاهایی که در بیش از یک جلسه دیده شده‌اند',
                'Errors seen in more than one session',
              )}
            </CardDescription>
          </CardHeader>
          <CardContent className="gap-0">
            {recurring.length ? (
              <ul className="divide-y divide-border/70">
                {recurring.map((e) => (
                  <li
                    key={e.text}
                    className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                    >
                      <Icon name="circle-alert" size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-foreground">
                        {e.kind}
                      </div>
                      <div
                        dir="ltr"
                        title={e.text}
                        className="mt-0.5 truncate font-mono text-xs text-muted-foreground"
                      >
                        {e.text.replace(/^design:\s*/, '')}
                      </div>
                    </div>
                    <Badge
                      variant="destructive"
                      className="shrink-0 tabular-nums"
                    >
                      {number(e.sessions)}{' '}
                      {tx('جلسه', e.sessions === 1 ? 'session' : 'sessions')}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                size="sm"
                title={tx('خطای تکراری دیده نشده است.', 'No recurring errors.')}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
