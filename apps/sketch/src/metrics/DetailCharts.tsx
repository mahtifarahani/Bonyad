import type { SessionMetrics } from '../../shared/protocol.ts'
import type { LegendItem } from './charts'
import type { TimelineRow, TurnBar } from './format'

import { useMemo } from 'react'
import { Chart } from '@bonyad/ui/chart'
import { barX, barY, defineChart, dot, ruleX } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'

import { formatNumber } from '@/lib/intl'
import { stopReasonLabel } from '@/lib/labels'

import { ChartBody, ChartCard, ChartTip } from './charts'
import { formatClock, number, toolGrid, turnBars, turnTimeline } from './format'
import { tx } from '@/lib/i18n'

type TurnTimelineRow = Extract<TimelineRow, { kind: 'turn' }>
type MessagePoint = { kind: 'message'; id: string; label: string; at: number }

const SERIES_COLOR = {
  steps: 'var(--chart-1)',
  input: 'var(--chart-2)',
  output: 'var(--chart-4)',
} as const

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
        ? [1e6, tx('میلیون', 'M')]
        : top >= 1e3
          ? [1e3, tx('هزار', 'K')]
          : [1, '']
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(data, {
            x: 'label',
            y: dataKey,
            fill: SERIES_COLOR[dataKey],
            radius: { end: 5 },
            maxThickness: 32,
          }),
        ],
        scales: {
          x: {
            scale: () => scaleBand<string>().padding(0.24),
            axis: { line: false, ticks: { size: 0 } },
          },
          y: {
            scale: scaleLinear,
            nice: true,
            grid: true,
            axis: {
              line: false,
              ticks: {
                size: 0,
                count: 3,
                format: (v) => formatNumber(Number(v) / div, 1),
              },
            },
          },
        },
        focus: 'nearest-x',
        tooltip: { use: tooltip, sticky: false },
      }),
    [data, dataKey, div],
  )

  return (
    <ChartCard
      testId={`metrics-turn-${dataKey}`}
      as="h3"
      title={title}
      subtitle={unit || undefined}
    >
      <ChartBody
        height={140}
        empty={none ? tx('ثبت نشده است.', 'Not recorded.') : undefined}
        label={title}
      >
        <Chart
          definition={definition}
          ariaLabel={title}
          height={140}
          renderTooltipBody={({ points }) => {
            const p = points[0]?.datum
            if (!p) return null
            return (
              <ChartTip
                title={`${tx('نوبت', 'Turn')} ${p.label}`}
                rows={[[name, number(p[dataKey])]]}
              />
            )
          }}
        />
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

  const timelineDef = useMemo(() => {
    if (!t) return null
    const turns = t.rows.filter((r): r is TurnTimelineRow => r.kind === 'turn')
    const userRows: MessagePoint[] = t.userPoints.map((at, index) => ({
      kind: 'message',
      id: `msg-${index}`,
      label: tx('پیام‌ها', 'Messages'),
      at,
    }))
    const minSpan = Math.max(t.end * 0.004, 1)
    const labels = t.rows.map((r) => r.label)

    return defineChart({
      marks: [
        barX(turns, {
          id: 'turn',
          y: 'label',
          x1: 'start',
          x2: (r) =>
            r.start + (r.open ? minSpan : Math.max(r.duration, minSpan)),
          key: 'turn',
          fill: 'var(--chart-1)',
          radius: (r) => (r.open ? 0 : 4),
          maxThickness: 18,
        }),
        ...(t.firstGreen !== null
          ? [
              ruleX([t.firstGreen], {
                id: 'first-green',
                stroke: 'var(--muted-foreground)',
                strokeDasharray: '4 4',
              }),
            ]
          : []),
        ...(t.approved !== null
          ? [
              ruleX([t.approved], {
                id: 'approved',
                stroke: 'var(--chart-2)',
              }),
            ]
          : []),
        dot(userRows, {
          id: 'user-messages',
          x: 'at',
          y: 'label',
          key: 'id',
          r: 4.5,
          fill: 'var(--chart-1)',
          stroke: 'var(--card)',
          strokeWidth: 2,
        }),
      ],
      scales: {
        x: {
          scale: () => scaleLinear().domain([0, t.end]),
          grid: true,
          axis: {
            line: false,
            ticks: {
              size: 0,
              values: t.ticks,
              format: (v) => formatClock(Number(v)),
            },
          },
        },
        y: {
          scale: () => scaleBand<string>().domain(labels).padding(0.25),
          axis: { line: false, ticks: { size: 0 } },
        },
      },
      tooltip: { use: tooltip, sticky: false },
    })
  }, [t])

  if (!t || !timelineDef) return null
  const legend: LegendItem[] = [
    { kind: 'bar', label: tx('نوبت', 'Turn') },
    { kind: 'dot', label: tx('پیام کاربر', 'User message') },
    ...(t.firstGreen !== null
      ? [
          {
            kind: 'dashed' as const,
            label: tx('اولین پیش‌نمایش سالم', 'First healthy preview'),
          },
        ]
      : []),
    ...(t.approved !== null
      ? [{ kind: 'line' as const, label: tx('تأیید', 'Approved') }]
      : []),
  ]
  const height = t.rows.length * 32 + 32
  const timelineLabel = tx(
    `${number(s.turns.length)} نوبت در ${formatClock(t.rawEnd)}`,
    `${number(s.turns.length)} turns in ${formatClock(t.rawEnd)}`,
  )

  return (
    <div className="flex flex-col gap-4">
      <ChartCard
        testId="metrics-timeline"
        title={tx('خط زمانی نوبت‌ها', 'Turn timeline')}
        subtitle={tx(
          'از اولین پیام کاربر؛ فاصلهٔ میان نوارها زمان انتظار برای کاربر است.',
          'From the first user message; gaps between bars are time spent waiting for the user.',
        )}
        legend={legend}
      >
        <ChartBody height={height} label={timelineLabel}>
          <Chart
            definition={timelineDef}
            ariaLabel={timelineLabel}
            height={height}
            onRender={({ svg }) => {
              for (const el of svg.querySelectorAll(
                'g[data-ts-key="turn"] > *',
              )) {
                el.setAttribute('data-turn', '')
              }
            }}
            renderTooltipBody={({ points }) => {
              const datum = points[0]?.datum
              if (!datum || datum.kind !== 'turn') return null
              return (
                <ChartTip
                  title={datum.label}
                  rows={[
                    [tx('شروع', 'Start'), formatClock(datum.start)],
                    [
                      tx('مدت', 'Duration'),
                      datum.open
                        ? tx('ثبت نشده', 'Not recorded')
                        : formatClock(datum.duration),
                    ],
                    [tx('گام‌ها', 'Steps'), number(datum.steps)],
                    [tx('پایان', 'End'), stopReasonLabel(datum.stopReason)],
                  ]}
                />
              )
            }}
          />
        </ChartBody>
        {t.partialMessages && (
          <p className="text-xs text-muted-foreground">
            {tx(
              'برای این جلسه فقط زمان اولین پیام ثبت شده است.',
              'Only the first message’s time was recorded for this session.',
            )}
          </p>
        )}
      </ChartCard>

      <div
        data-testid="metrics-turn-charts"
        className="grid gap-4 @min-[700px]:grid-cols-3"
      >
        <Small
          title={tx('گام‌ها در هر نوبت', 'Steps per turn')}
          name={tx('گام‌ها', 'Steps')}
          data={bars}
          dataKey="steps"
        />
        <Small
          title={tx('توکن ورودی در هر نوبت', 'Input tokens per turn')}
          name={tx('توکن ورودی', 'Input tokens')}
          data={bars}
          dataKey="input"
        />
        <Small
          title={tx('توکن خروجی در هر نوبت', 'Output tokens per turn')}
          name={tx('توکن خروجی', 'Output tokens')}
          data={bars}
          dataKey="output"
        />
      </div>

      <ChartCard
        testId="metrics-tool-grid"
        title={tx('ابزارها در هر نوبت', 'Tools per turn')}
        subtitle={tx(
          'تعداد فراخوانی؛ خانهٔ پررنگ‌تر یعنی بیشتر',
          'Call count; a darker cell means more',
        )}
      >
        {g.kinds.length ? (
          <div className="-mx-(--card-spacing) -mb-(--card-spacing) overflow-x-auto">
            <table
              aria-label={tx('ابزارها در هر نوبت', 'Tools per turn')}
              className="w-full table-fixed border-collapse text-xs"
              style={{ minWidth: 56 + g.kinds.length * 104 }}
            >
              <colgroup>
                <col className="w-14" />
              </colgroup>
              <thead>
                <tr className="bg-muted/40">
                  <th
                    scope="col"
                    className="h-9 border-t border-border px-3 text-start font-medium text-muted-foreground"
                  >
                    {tx('نوبت', 'Turn')}
                  </th>
                  {g.kinds.map((k) => (
                    <th
                      key={k.kind}
                      scope="col"
                      className="h-9 truncate border-t border-border px-2 text-start font-medium text-muted-foreground"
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
                      className="h-9 border-t border-border/70 px-3 text-start font-medium text-muted-foreground tabular-nums"
                    >
                      {number(r.turn)}
                    </th>
                    {r.counts.map((c, i) => {
                      const ratio = g.max > 0 ? c / g.max : 0
                      const strong = ratio >= 0.72
                      const tint = 10 + Math.round(ratio * 18)
                      return (
                        <td
                          key={i}
                          className="h-9 border-t border-border/70 px-1.5"
                        >
                          {c ? (
                            <span
                              className="flex h-6 w-full items-center rounded-md px-2 font-medium tabular-nums"
                              style={{
                                background: strong
                                  ? 'var(--primary)'
                                  : `color-mix(in oklch, var(--primary) ${tint}%, transparent)`,
                                color: strong
                                  ? 'var(--primary-foreground)'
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
            {tx('هنوز ابزاری فراخوانی نشده است.', 'No tools called yet.')}
          </p>
        )}
      </ChartCard>
    </div>
  )
}
