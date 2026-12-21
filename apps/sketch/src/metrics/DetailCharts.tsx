import type { SessionMetrics } from '../../shared/protocol.ts'
import type { LegendItem } from './charts'
import type { TimelineRow, TurnBar } from './format'

import { useMemo } from 'react'
import { Chart } from '@bonyad/ui/chart'
import { barX, barY, defineChart, dot, ruleX } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { tooltip } from '@tanstack/charts/tooltip'

import { faNumber } from '@/lib/fa'
import { stopReasonLabel } from '@/lib/labels'

import { ChartBody, ChartCard, ChartTip } from './charts'
import { formatClock, number, toolGrid, turnBars, turnTimeline } from './format'

type TurnTimelineRow = Extract<TimelineRow, { kind: 'turn' }>
type MessagePoint = { kind: 'message'; id: string; label: string; at: number }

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
  const definition = useMemo(
    () =>
      defineChart({
        marks: [
          barY(data, {
            x: 'label',
            y: dataKey,
            fill: 'var(--muted-foreground)',
            radius: { end: 4 },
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
                format: (v) => faNumber(Number(v) / div, 1),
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
        empty={none ? 'ثبت نشده است.' : undefined}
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
                title={`نوبت ${p.label}`}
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
      label: 'پیام‌ها',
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
          fill: 'var(--muted-foreground)',
          radius: (r) => (r.open ? 0 : 4),
          maxThickness: 18,
        }),
        ...(t.firstGreen !== null
          ? [
              ruleX([t.firstGreen], {
                id: 'first-green',
                stroke: 'var(--foreground)',
                strokeDasharray: '4 4',
              }),
            ]
          : []),
        ...(t.approved !== null
          ? [
              ruleX([t.approved], {
                id: 'approved',
                stroke: 'var(--foreground)',
              }),
            ]
          : []),
        dot(userRows, {
          id: 'user-messages',
          x: 'at',
          y: 'label',
          key: 'id',
          r: 4,
          fill: 'var(--foreground)',
          stroke: 'var(--background)',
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
    { kind: 'bar', label: 'نوبت' },
    { kind: 'dot', label: 'پیام کاربر' },
    ...(t.firstGreen !== null
      ? [{ kind: 'dashed' as const, label: 'اولین پیش‌نمایش سالم' }]
      : []),
    ...(t.approved !== null ? [{ kind: 'line' as const, label: 'تأیید' }] : []),
  ]
  const height = t.rows.length * 32 + 32
  const timelineLabel = `${number(s.turns.length)} نوبت در ${formatClock(t.rawEnd)}`

  return (
    <div className="mt-8 flex flex-col gap-4">
      <ChartCard
        testId="metrics-timeline"
        title="خط زمانی نوبت‌ها"
        subtitle="از اولین پیام کاربر؛ فاصلهٔ میان نوارها زمان انتظار برای کاربر است."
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
                    ['شروع', formatClock(datum.start)],
                    [
                      'مدت',
                      datum.open ? 'ثبت نشده' : formatClock(datum.duration),
                    ],
                    ['گام‌ها', number(datum.steps)],
                    ['پایان', stopReasonLabel(datum.stopReason)],
                  ]}
                />
              )
            }}
          />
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
