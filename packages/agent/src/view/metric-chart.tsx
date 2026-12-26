'use client'

import * as React from 'react'

import { Chart, ChartTooltipContent } from '@bonyad/ui/chart'
import { isISODate } from '@bonyad/ui/lib/locale'
import { useLocale } from '@bonyad/ui/locale'
import { areaY, barY, defineChart, lineY } from '@tanstack/charts'
import { scaleBand } from '@tanstack/charts/scales/band'
import { scaleLinear } from '@tanstack/charts/scales/linear'
import { scalePoint } from '@tanstack/charts/scales/point'
import { tooltip } from '@tanstack/charts/tooltip'

import type { MetricData, Unit } from '../sources'
import { useFormatUnit } from './use-format-unit'

type Point = NonNullable<MetricData['points']>[number]

/** Days as a line, names as bars. */
export default function MetricChart({
  points,
  unit,
  title,
}: {
  points: Point[]
  unit?: Unit
  title: string
}) {
  const { formatDate, formatNumber, locale } = useLocale()
  const formatUnit = useFormatUnit()
  const label = React.useCallback(
    (x: string) =>
      isISODate(x) ? formatDate(x, { day: 'numeric', month: 'short' }) : x,
    [formatDate],
  )

  const definition = React.useMemo(() => {
    const overTime = points.every((point) => isISODate(point.x))
    const encoding = { x: 'x', y: 'y' } as const
    // At most six labels: a chat is narrow.
    const every = Math.ceil(points.length / 6)
    const labelled = new Set(
      points.filter((_, index) => index % every === 0).map((point) => point.x),
    )
    return defineChart({
      marks: overTime
        ? [
            areaY(points, {
              ...encoding,
              fill: 'var(--chart-1)',
              fillOpacity: 0.16,
            }),
            lineY(points, {
              ...encoding,
              stroke: 'var(--chart-1)',
              strokeWidth: 2,
            }),
          ]
        : [barY(points, { ...encoding, fill: 'var(--chart-1)' })],
      scales: {
        x: {
          scale: () =>
            overTime
              ? scalePoint<string>().padding(0.2)
              : scaleBand<string>().padding(0.35),
          axis: {
            line: false,
            ticks: {
              size: 0,
              format: (value) =>
                !overTime || labelled.has(String(value))
                  ? label(String(value))
                  : '',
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
              format: (value) =>
                formatNumber(
                  Number(value),
                  unit === 'percent'
                    ? { style: 'percent' }
                    : { notation: 'compact' },
                ),
            },
          },
        },
      },
      focus: 'nearest-x',
      tooltip,
    })
  }, [points, unit, label, formatNumber])

  return (
    <Chart
      definition={definition}
      ariaLabel={title}
      height={180}
      renderTooltipBody={({ points: [point] }) =>
        point ? (
          <ChartTooltipContent
            dir={locale.startsWith('fa') ? 'rtl' : undefined}
            title={label(point.datum.x)}
            rows={[
              {
                label: title,
                value: formatUnit(point.datum.y, unit),
                color: 'var(--chart-1)',
              },
            ]}
          />
        ) : null
      }
    />
  )
}
