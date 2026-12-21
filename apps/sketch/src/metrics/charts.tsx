import type { ReactElement } from 'react'
import type { ReactNode } from 'react'

import { ChartContainer } from '@bonyad/ui/chart'

export const AXIS_TICK = { fontSize: 12, fill: 'var(--muted-foreground)' }
export const CATEGORY_TICK = { fontSize: 12, fill: 'var(--muted-foreground)' }

export type LegendItem = {
  kind: 'dot' | 'hollow' | 'bar' | 'dashed' | 'line'
  label: string
}
const SWATCH: Record<LegendItem['kind'], string> = {
  dot: 'size-2 rounded-full bg-foreground',
  hollow: 'size-2 rounded-full border-[1.5px] border-muted-foreground',
  bar: 'h-2 w-3 rounded-[2px] bg-muted-foreground',
  dashed: 'w-3 border-t border-dashed border-foreground',
  line: 'w-3 border-t border-foreground',
}

export function ChartCard({
  testId,
  title,
  subtitle,
  legend,
  as: Heading = 'h2',
  children,
}: {
  testId: string
  title: string
  subtitle?: string
  legend?: LegendItem[]
  as?: 'h2' | 'h3'
  children: ReactNode
}) {
  return (
    <section
      data-testid={testId}
      className="min-w-0 rounded-lg border border-border p-4"
    >
      <Heading
        className={
          Heading === 'h2'
            ? 'text-sm font-semibold text-foreground'
            : 'text-sm font-medium text-foreground'
        }
      >
        {title}
      </Heading>
      {subtitle && (
        <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
      )}
      {legend && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={SWATCH[item.kind]} />
              {item.label}
            </span>
          ))}
        </div>
      )}
      <div className="mt-3">{children}</div>
    </section>
  )
}

export function ChartBody({
  height,
  label,
  empty,
  children,
}: {
  height: number
  label: string
  empty?: string
  children: ReactElement
}) {
  if (empty)
    return (
      <p
        style={{ height }}
        className="flex items-center justify-center text-sm text-muted-foreground"
      >
        {empty}
      </p>
    )
  return (
    <figure aria-label={label}>
      <ChartContainer
        config={{}}
        dir="ltr"
        aria-hidden
        style={{ height }}
        className="aspect-auto w-full"
      >
        {children}
      </ChartContainer>
    </figure>
  )
}

export function ChartTip({
  title,
  rows,
}: {
  title: string
  rows: [string, string][]
}) {
  return (
    <div
      dir="rtl"
      className="min-w-36 rounded-md border border-border bg-popover px-2.5 py-2 text-xs text-muted-foreground shadow-float"
    >
      <div className="font-medium text-foreground">{title}</div>
      {rows.map(([k, v]) => (
        <div key={k} className="mt-1 flex justify-between gap-4">
          <span>{k}</span>
          <span className="text-foreground">{v}</span>
        </div>
      ))}
    </div>
  )
}
