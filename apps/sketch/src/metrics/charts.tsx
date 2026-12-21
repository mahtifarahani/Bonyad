import type { ReactNode } from 'react'

import { Card, CardContent, CardDescription, CardHeader } from '@bonyad/ui/card'
import { cn } from 'tailwind-variants'
import { DIR } from '@/lib/i18n'

export type LegendItem = {
  kind: 'dot' | 'hollow' | 'bar' | 'dashed' | 'line'
  label: string
}

const SWATCH: Record<LegendItem['kind'], string> = {
  dot: 'size-2.5 rounded-full bg-chart-1',
  hollow: 'size-2.5 rounded-full border-2 border-muted-foreground bg-card',
  bar: 'h-2.5 w-3.5 rounded-[3px] bg-chart-1',
  dashed: 'w-3.5 border-t-2 border-dashed border-muted-foreground',
  line: 'w-3.5 border-t-2 border-chart-2',
}

export function ChartCard({
  testId,
  title,
  subtitle,
  legend,
  as: Heading = 'h2',
  className,
  children,
}: {
  testId: string
  title: string
  subtitle?: string
  legend?: LegendItem[]
  as?: 'h2' | 'h3'
  className?: string
  children: ReactNode
}) {
  return (
    <Card data-testid={testId} className={cn('min-w-0', className)}>
      <CardHeader className="gap-1.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <Heading
              data-slot="card-title"
              className={
                Heading === 'h2'
                  ? 'font-heading text-[15px] leading-snug font-semibold text-foreground'
                  : 'font-heading text-sm leading-snug font-semibold text-foreground'
              }
            >
              {title}
            </Heading>
            {subtitle && <CardDescription>{subtitle}</CardDescription>}
          </div>
          {legend && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {legend.map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <span aria-hidden className={SWATCH[item.kind]} />
                  {item.label}
                </span>
              ))}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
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
  children: ReactNode
}) {
  if (empty)
    return (
      <p
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-dashed border-border/70 bg-muted/30 px-4 text-center text-sm text-muted-foreground"
      >
        {empty}
      </p>
    )
  return <figure aria-label={label}>{children}</figure>
}

export function ChartTip({
  title,
  rows,
}: {
  title: string
  rows: [string, string][]
}) {
  return (
    <div dir={DIR} className="min-w-40 text-xs text-muted-foreground">
      <div className="border-b border-border/70 pb-1.5 font-semibold text-foreground">
        {title}
      </div>
      <div className="mt-1.5 space-y-1">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4">
            <span>{k}</span>
            <span className="font-medium text-foreground tabular-nums">
              {v}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
