import type { SessionMetrics } from '../../shared/protocol.ts'
import type { TokenBar, TtfpPoint } from './format'

import { useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ReferenceLine,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { faNumber } from '@/lib/fa'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'

import {
  AXIS_TICK,
  CATEGORY_TICK,
  ChartBody,
  ChartCard,
  ChartTip,
} from './charts'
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

const tip = {
  cursor: false,
  isAnimationActive: false,
  offset: 12,
  wrapperStyle: { outline: 'none' },
}

type TipProps<T> = { active?: boolean; payload?: { payload: T }[] }

function TtfpDot({
  cx,
  cy,
  payload,
}: {
  cx?: number
  cy?: number
  payload?: TtfpPoint
}) {
  if (cx === undefined || cy === undefined || !payload) return null
  return (
    <g data-point style={{ cursor: 'pointer' }}>
      <circle cx={cx} cy={cy} r={10} fill="transparent" />
      {payload.approved ? (
        <circle
          cx={cx}
          cy={cy}
          r={4}
          fill="var(--foreground)"
          stroke="var(--background)"
          strokeWidth={2}
        />
      ) : (
        <circle
          cx={cx}
          cy={cy}
          r={4}
          fill="var(--background)"
          stroke="var(--muted-foreground)"
          strokeWidth={1.5}
        />
      )}
    </g>
  )
}

function TtfpTip({ active, payload }: TipProps<TtfpPoint>) {
  const p = payload?.[0]?.payload
  if (!active || !p) return null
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
}

function TokenTip({ active, payload }: TipProps<TokenBar>) {
  const p = payload?.[0]?.payload
  if (!active || !p) return null
  return (
    <ChartTip
      title={date(p.at)}
      rows={[
        ['ورودی', number(p.input)],
        ['خروجی', number(p.output)],
      ]}
    />
  )
}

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
  const minuteTicks = Array.from(
    { length: Math.max(1, Math.ceil(maxMinutes / minuteStep)) + 1 },
    (_, i) => i * minuteStep,
  )
  const open = (id: string) =>
    navigate({ to: `/metrics/${encodeURIComponent(id)}` })
  const mixHeight = Math.max(120, mix.length * 28 + 8)
  const cut =
    bars.length === TOKEN_SESSION_LIMIT && sessions.length > TOKEN_SESSION_LIMIT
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
            label={`زمان تا اولین پیش‌نمایش سالم برای ${number(series.points.length)} جلسه؛ میانه ${formatClock(k.ttfpMedianMs)}`}
          >
            <ScatterChart
              accessibilityLayer={false}
              margin={{ top: 8, right: 16, bottom: 0, left: 0 }}
            >
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="at"
                type="number"
                scale="time"
                domain={series.domain}
                tickCount={5}
                tickFormatter={shortDate}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
                tickMargin={8}
              />
              <YAxis
                dataKey="ms"
                type="number"
                allowDecimals={false}
                domain={[0, minuteTicks.at(-1)! * 60000]}
                ticks={minuteTicks.map((m) => m * 60000)}
                width={40}
                tickFormatter={(ms: number) => faNumber(Math.round(ms / 60000))}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
              />
              {k.ttfpMedianMs !== null && (
                <ReferenceLine
                  y={k.ttfpMedianMs}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  ifOverflow="extendDomain"
                />
              )}
              <Tooltip {...tip} content={<TtfpTip />} />
              <Scatter
                data={series.points}
                isAnimationActive={false}
                shape={TtfpDot as never}
                onClick={(point) => open((point.payload as TtfpPoint).id)}
              />
            </ScatterChart>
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
            label={mix
              .slice(0, 3)
              .map((m) => `${m.label} ${number(m.count)}`)
              .join('، ')}
          >
            <BarChart
              accessibilityLayer={false}
              data={mix}
              layout="vertical"
              margin={{ top: 0, right: 72, bottom: 0, left: 0 }}
              barCategoryGap={6}
            >
              <XAxis type="number" hide domain={[0, 'dataMax']} />
              <YAxis
                type="category"
                dataKey="label"
                width={120}
                axisLine={false}
                tickLine={false}
                tick={CATEGORY_TICK}
                orientation="left"
              />
              <Bar
                dataKey="count"
                fill="var(--muted-foreground)"
                radius={[0, 4, 4, 0]}
                barSize={16}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="count"
                  position="right"
                  content={
                    ((props: {
                      x?: number
                      y?: number
                      width?: number
                      height?: number
                      index?: number
                    }) => {
                      const m = mix[props.index ?? 0]
                      if (!m) return null
                      return (
                        <text
                          x={(props.x ?? 0) + (props.width ?? 0) + 8}
                          y={(props.y ?? 0) + (props.height ?? 0) / 2}
                          dominantBaseline="central"
                          fontSize={12}
                          fill="var(--muted-foreground)"
                        >
                          {percent(m.share)}
                          <tspan dx={8} fill="var(--muted-foreground)">
                            {faNumber(m.count)}
                          </tspan>
                        </text>
                      )
                    }) as never
                  }
                />
              </Bar>
            </BarChart>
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
            label={`توکن ورودی برای ${number(bars.length)} جلسه`}
          >
            <BarChart
              accessibilityLayer={false}
              data={bars}
              margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
              barCategoryGap="20%"
            >
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="id"
                tickFormatter={(id: string) =>
                  shortDate(bars.find((b) => b.id === id)?.at ?? 0)
                }
                interval="preserveStartEnd"
                minTickGap={24}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
                tickMargin={8}
              />
              <YAxis
                width={48}
                tickFormatter={compact}
                axisLine={false}
                tickLine={false}
                tick={AXIS_TICK}
              />
              <Tooltip
                {...tip}
                cursor={{ fill: 'var(--muted)' }}
                content={<TokenTip />}
              />
              <Bar
                dataKey="input"
                fill="var(--muted-foreground)"
                activeBar={{ fill: 'var(--foreground)' }}
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
                style={{ cursor: 'pointer' }}
                onClick={(bar) => open((bar.payload as TokenBar).id)}
              />
            </BarChart>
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
