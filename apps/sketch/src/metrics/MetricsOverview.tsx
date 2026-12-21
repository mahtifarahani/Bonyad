import type { SessionMetrics } from '../../shared/protocol.ts'

import { useMemo } from 'react'
import { Chart } from '@bonyad/ui/chart'
import { barX, barY, defineChart, dot, ruleY, text } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'
import { useNavigate } from '@tanstack/react-router'

import { faNumber } from '@/lib/fa'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'

import { ChartBody, ChartCard, ChartTip } from './charts'
import {
  compact,
  date,
  faCost,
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

function Kpi({
  testId,
  label,
  value,
  unit,
  sub,
}: {
  testId: string
  label: string
  value: string
  unit?: string
  sub: string
}) {
  const none = value === '—'
  return (
    <div data-testid={testId} className="min-w-0 bg-background px-4 py-3">
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd
        className={`mt-1 text-xl font-semibold ${none ? 'text-muted-foreground' : 'text-foreground'}`}
      >
        {value}
        {unit && !none && (
          <span className="ms-1 text-sm font-normal text-muted-foreground">
            {unit}
          </span>
        )}
      </dd>
      <dd className="mt-0.5 min-h-[18px] truncate text-xs text-muted-foreground">
        {sub}
      </dd>
    </div>
  )
}

export const KPI_GRID =
  'grid grid-cols-6 gap-px overflow-hidden rounded-lg border border-border bg-border @min-[880px]:grid-cols-5 [&>*]:col-span-2 [&>*:nth-child(n+4)]:col-span-3 @min-[880px]:[&>*]:col-span-1 @min-[880px]:[&>*:nth-child(n+4)]:col-span-1'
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
          r: 4,
          fill: 'var(--foreground)',
          stroke: 'var(--background)',
          strokeWidth: 2,
        }),
        dot(unapprovedPoints, {
          id: 'ttfp-unapproved',
          x: 'at',
          y: 'ms',
          key: 'id',
          r: 4,
          fill: 'var(--background)',
          stroke: 'var(--muted-foreground)',
          strokeWidth: 1.5,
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
              format: (ms) => faNumber(Math.round(Number(ms) / 60000)),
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
          fill: 'var(--muted-foreground)',
          radius: { end: 4 },
          maxThickness: 16,
        }),
        text(mix, {
          id: 'tool-mix-labels',
          x: 'count',
          y: 'label',
          key: 'kind',
          text: (m) => `${percent(m.share)}  ${faNumber(m.count)}`,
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
            fill: 'var(--muted-foreground)',
            radius: { end: 4 },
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

  const ttfpLabel = `زمان تا اولین پیش‌نمایش سالم برای ${number(series.points.length)} جلسه؛ میانه ${formatClock(k.ttfpMedianMs)}`
  const mixLabel = mix
    .slice(0, 3)
    .map((m) => `${m.label} ${number(m.count)}`)
    .join('، ')
  const tokensLabel = `توکن ورودی برای ${number(bars.length)} جلسه`

  return (
    <div className="flex flex-col gap-4">
      <dl data-testid="metrics-kpis" className={KPI_GRID}>
        <Kpi
          testId="metrics-kpi-ttfp"
          label={kpiLabels.ttfp}
          value={formatClock(k.ttfpMedianMs)}
          sub={
            k.ttfpCount
              ? `میانهٔ ${number(k.ttfpCount)} جلسه`
              : 'هنوز پیش‌نمایش سالمی ثبت نشده است.'
          }
        />
        <Kpi
          testId="metrics-kpi-messages"
          label={kpiLabels.messages}
          value={
            k.messagesMedian === null ? '—' : faNumber(k.messagesMedian, 1)
          }
          unit="پیام"
          sub={
            k.approved
              ? `میانهٔ ${number(k.approved)} جلسهٔ تأییدشده`
              : 'هنوز جلسه‌ای تأیید نشده است.'
          }
        />
        <Kpi
          testId="metrics-kpi-approval"
          label={kpiLabels.approval}
          value={percent(k.approvalRate)}
          sub={`${number(k.approved)} از ${number(k.started)} جلسهٔ شروع‌شده`}
        />
        <Kpi
          testId="metrics-kpi-tokens"
          label={kpiLabels.tokens}
          value={compact(k.inputTokens)}
          sub={`خروجی: ${compact(k.outputTokens)}`}
        />
        <Kpi
          testId="metrics-kpi-cost"
          label={kpiLabels.cost}
          value={faCost(k.cost)}
          sub={
            k.costCount === 0
              ? 'هزینه از سرویس گزارش نشده است.'
              : k.costCount < k.sessions
                ? `از ${number(k.costCount)} جلسه`
                : ''
          }
        />
      </dl>

      <div className={ROW_GRID}>
        <ChartCard
          testId="metrics-chart-ttfp"
          title="زمان تا اولین پیش‌نمایش سالم در هر جلسه"
          subtitle="دقیقه؛ هر نقطه یک جلسه است."
          legend={[
            { kind: 'dot', label: 'تأییدشده' },
            { kind: 'hollow', label: 'تأییدنشده' },
            { kind: 'dashed', label: 'میانه' },
          ]}
        >
          <ChartBody
            height={240}
            empty={
              series.points.length
                ? undefined
                : 'هنوز پیش‌نمایش سالمی ثبت نشده است.'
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
                      ['زمان تا پیش‌نمایش', formatClock(p.ms)],
                      ['پیام‌های کاربر', number(p.userMessages)],
                      ['وضعیت', p.approved ? 'تأییدشده' : 'تأییدنشده'],
                    ]}
                  />
                )
              }}
            />
          </ChartBody>
          {series.missing > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {number(series.missing)} جلسه بدون پیش‌نمایش سالم رسم نشده است.
            </p>
          )}
        </ChartCard>

        <ChartCard
          testId="metrics-chart-tools"
          title="ترکیب ابزارها"
          subtitle="تعداد فراخوانی در همهٔ نوبت‌ها، نه زمان"
        >
          <ChartBody
            height={mixHeight}
            empty={mix.length ? undefined : 'هنوز ابزاری فراخوانی نشده است.'}
            label={mixLabel}
          >
            <Chart
              definition={mixDef}
              ariaLabel={mixLabel || 'ترکیب ابزارها'}
              height={mixHeight}
            />
          </ChartBody>
        </ChartCard>
      </div>

      <div className={ROW_GRID}>
        <ChartCard
          testId="metrics-chart-tokens"
          title="توکن ورودی در هر جلسه"
          subtitle={
            cut ? `${number(bars.length)} جلسهٔ آخر` : 'هر ستون یک جلسه است.'
          }
        >
          <ChartBody
            height={200}
            empty={bars.length ? undefined : 'هنوز توکنی ثبت نشده است.'}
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
                      ['ورودی', number(p.input)],
                      ['خروجی', number(p.output)],
                    ]}
                  />
                )
              }}
            />
          </ChartBody>
        </ChartCard>

        <section
          data-testid="metrics-errors-recurring"
          className="min-w-0 rounded-lg border border-border p-4"
        >
          <h2 className="text-sm font-semibold text-foreground">
            خطاهای تکراری
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            خطاهایی که در بیش از یک جلسه دیده شده‌اند
          </p>
          {recurring.length ? (
            <ul className="-mx-4 -mb-4 mt-3">
              {recurring.map((e) => (
                <li
                  key={e.text}
                  className="flex items-start gap-2 border-t border-border px-4 py-2"
                >
                  <Icon
                    name="circle-alert"
                    className="mt-0.5 shrink-0 text-destructive"
                  />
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
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {number(e.sessions)} جلسه
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3">
              <EmptyState size="sm" title="خطای تکراری دیده نشده است." />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
