import type { SessionMetrics } from '../../shared/protocol.ts'
import type { LegendItem } from './charts'
import type { TimelineRow, TurnBar } from './format'

import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { faNumber } from '@/lib/fa'
import { stopReasonLabel } from '@/lib/labels'

import {
  AXIS_TICK,
  CATEGORY_TICK,
  ChartBody,
  ChartCard,
  ChartTip,
} from './charts'
import { formatClock, number, toolGrid, turnBars, turnTimeline } from './format'

const tip = {
  isAnimationActive: false,
  offset: 12,
  wrapperStyle: { outline: 'none' },
}
const hover = { fill: 'var(--muted)' }

type ShapeProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: TimelineRow
}

function TurnBarShape({
  x = 0,
  y = 0,
  width = 0,
  height = 0,
  payload,
}: ShapeProps) {
  if (!payload || payload.kind === 'messages') return null
  if (payload.open)
    return (
      <rect
        data-turn
        x={x}
        y={y}
        width={2}
        height={height}
        fill="var(--muted-foreground)"
      />
    )
  return (
    <rect
      data-turn
      x={x}
      y={y}
      width={Math.max(width, 2)}
      height={height}
      rx={4}
      fill="var(--muted-foreground)"
    />
  )
}

function TurnTip({
  active,
  payload,
}: {
  active?: boolean
  payload?: { payload: TimelineRow }[]
}) {
  const r = payload?.[0]?.payload
  if (!active || !r || r.kind === 'messages') return null
  return (
    <ChartTip
      title={r.label}
      rows={[
        ['شروع', formatClock(r.start)],
        ['مدت', r.open ? 'ثبت نشده' : formatClock(r.duration)],
        ['گام‌ها', number(r.steps)],
        ['پایان', stopReasonLabel(r.stopReason)],
      ]}
    />
  )
}

function Small({
  title,
  name,
  data,
  dataKey,
}: {
  title: string
  name: string
  data: TurnBar[]
  dataKey: 'steps' | 'input' | 'output'
}) {
  const none = data.every((d) => d[dataKey] === null)
  const top = Math.max(0, ...data.map((d) => d[dataKey] ?? 0))
  const [div, unit] =
    dataKey === 'steps'
      ? [1, '']
      : top >= 1e6
        ? [1e6, 'میلیون']
        : top >= 1e3
          ? [1e3, 'هزار']
          : [1, '']
  const fmt = (n: number) => faNumber(n / div, 1)
  return (
    <ChartCard
      testId={`metrics-turn-${dataKey}`}
      as="h3"
      title={title}
      subtitle={unit || undefined}
    >
      <ChartBody
        height={140}
        empty={none ? 'ثبت نشده است.' : undefined}
        label={title}
      >
        <BarChart
          accessibilityLayer={false}
          data={data}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          barCategoryGap="24%"
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
          />
          <YAxis
            width={40}
            allowDecimals={false}
            tickCount={3}
            tickFormatter={fmt}
            axisLine={false}
            tickLine={false}
            tick={AXIS_TICK}
          />
          <Tooltip
            {...tip}
            cursor={hover}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as TurnBar | undefined
              if (!active || !p) return null
              return (
                <ChartTip
                  title={`نوبت ${p.label}`}
                  rows={[[name, number(p[dataKey])]]}
                />
              )
            }}
          />
          <Bar
            dataKey={dataKey}
            fill="var(--muted-foreground)"
            activeBar={{ fill: 'var(--foreground)' }}
            radius={[4, 4, 0, 0]}
            maxBarSize={32}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartBody>
    </ChartCard>
  )
}

export default function DetailCharts({
  session: s,
}: {
  session: SessionMetrics
}) {
  const t = useMemo(() => turnTimeline(s), [s])
  const bars = useMemo(() => turnBars(s), [s])
  const g = useMemo(() => toolGrid(s.turns), [s])
  if (!t) return null
  const legend: LegendItem[] = [
    { kind: 'bar', label: 'نوبت' },
    { kind: 'dot', label: 'پیام کاربر' },
    ...(t.firstGreen !== null
      ? [{ kind: 'dashed' as const, label: 'اولین پیش‌نمایش سالم' }]
      : []),
    ...(t.approved !== null ? [{ kind: 'line' as const, label: 'تأیید' }] : []),
  ]
  const height = t.rows.length * 32 + 32
  return (
    <div className="mt-8 flex flex-col gap-4">
      <ChartCard
        testId="metrics-timeline"
        title="خط زمانی نوبت‌ها"
        subtitle="از اولین پیام کاربر؛ فاصلهٔ میان نوارها زمان انتظار برای کاربر است."
        legend={legend}
      >
        <ChartBody
          height={height}
          label={`${number(s.turns.length)} نوبت در ${formatClock(t.rawEnd)}`}
        >
          <BarChart
            accessibilityLayer={false}
            data={t.rows}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 0, left: 0 }}
            barCategoryGap={8}
          >
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis
              type="number"
              domain={[0, t.end]}
              ticks={t.ticks}
              tickFormatter={formatClock}
              axisLine={false}
              tickLine={false}
              tick={AXIS_TICK}
              tickMargin={8}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={64}
              axisLine={false}
              tickLine={false}
              tick={CATEGORY_TICK}
            />
            <Tooltip {...tip} cursor={hover} content={<TurnTip />} />
            <Bar
              dataKey="start"
              stackId="t"
              fill="transparent"
              isAnimationActive={false}
              activeBar={false}
            />
            <Bar
              dataKey="duration"
              stackId="t"
              isAnimationActive={false}
              shape={TurnBarShape as never}
            />
            {t.firstGreen !== null && (
              <ReferenceLine
                x={t.firstGreen}
                stroke="var(--foreground)"
                strokeDasharray="4 4"
              />
            )}
            {t.approved !== null && (
              <ReferenceLine x={t.approved} stroke="var(--foreground)" />
            )}
            {t.userPoints.map((x, i) => (
              <ReferenceDot
                key={i}
                x={x}
                y="پیام‌ها"
                r={4}
                fill="var(--foreground)"
                stroke="var(--background)"
                strokeWidth={2}
                ifOverflow="visible"
              />
            ))}
          </BarChart>
        </ChartBody>
        {t.partialMessages && (
          <p className="mt-2 text-xs text-muted-foreground">
            برای این جلسه فقط زمان اولین پیام ثبت شده است.
          </p>
        )}
      </ChartCard>

      <div data-testid="metrics-turn-charts" className="grid grid-cols-3 gap-4">
        <Small
          title="گام‌ها در هر نوبت"
          name="گام‌ها"
          data={bars}
          dataKey="steps"
        />
        <Small
          title="توکن ورودی در هر نوبت"
          name="توکن ورودی"
          data={bars}
          dataKey="input"
        />
        <Small
          title="توکن خروجی در هر نوبت"
          name="توکن خروجی"
          data={bars}
          dataKey="output"
        />
      </div>

      <ChartCard
        testId="metrics-tool-grid"
        title="ابزارها در هر نوبت"
        subtitle="تعداد فراخوانی؛ خانهٔ تیره‌تر یعنی بیشتر"
      >
        {g.kinds.length ? (
          <div className="-mx-4 -mb-4 mt-3 overflow-x-auto">
            <table
              aria-label="ابزارها در هر نوبت"
              className="w-full table-fixed border-collapse text-xs"
              style={{ minWidth: 56 + g.kinds.length * 104 }}
            >
              <colgroup>
                <col className="w-14" />
              </colgroup>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="h-8 border-t border-border px-3 text-start font-normal text-muted-foreground"
                  >
                    نوبت
                  </th>
                  {g.kinds.map((k) => (
                    <th
                      key={k.kind}
                      scope="col"
                      className="h-8 truncate border-t border-border px-2 text-start font-normal text-muted-foreground"
                    >
                      {k.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
                  <tr key={r.turn}>
                    <th
                      scope="row"
                      className="h-8 border-t border-border px-3 text-start font-normal text-muted-foreground"
                    >
                      {number(r.turn)}
                    </th>
                    {r.counts.map((c, i) => {
                      const p = Math.round(8 + (52 * c) / g.max)
                      return (
                        <td key={i} className="h-8 border-t border-border px-1">
                          {c ? (
                            <span
                              className="flex h-6 w-full items-center rounded-sm px-2"
                              style={{
                                background: `color-mix(in oklab, var(--foreground) ${p}%, transparent)`,
                                color:
                                  p >= 40
                                    ? 'var(--background)'
                                    : 'var(--foreground)',
                              }}
                            >
                              {number(c)}
                            </span>
                          ) : null}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            هنوز ابزاری فراخوانی نشده است.
          </p>
        )}
      </ChartCard>
    </div>
  )
}
