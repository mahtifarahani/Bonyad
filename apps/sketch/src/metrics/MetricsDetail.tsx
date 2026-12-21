import type { SessionMetrics } from '../../shared/protocol.ts'

import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import { toolNameLabel } from '@/chat/tool-meta'
import { stopReasonLabel } from '@/lib/labels'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardDescription, CardHeader } from '@bonyad/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { cn } from 'tailwind-variants'

import DetailCharts from './DetailCharts'
import {
  errorKindLabel,
  formatCostLocal,
  formatClock,
  number,
  totals,
  visibleErrors,
} from './format'
import { sessionSummary } from './summary'
import { tx } from '@/lib/i18n'

export default function MetricsDetail({
  session: s,
}: {
  session: SessionMetrics
}) {
  const t = totals(s)
  const errors = visibleErrors(s.errorsHit)
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid gap-3 @min-[480px]:grid-cols-2 @min-[780px]:grid-cols-3">
        {sessionSummary.map(({ key, label, value }) => {
          const text = value(s, t)
          return (
            <Card key={key} size="sm" className="min-w-0 gap-1.5 px-4 py-3.5">
              <dt className="truncate text-xs font-medium text-muted-foreground">
                {label}
              </dt>
              <dd
                className={cn(
                  'truncate text-base font-semibold tabular-nums',
                  text === '—' ? 'text-muted-foreground' : 'text-foreground',
                )}
              >
                {text}
              </dd>
            </Card>
          )
        })}
      </dl>

      <DetailCharts session={s} />

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border py-4">
          <div className="space-y-0.5">
            <h2
              data-slot="card-title"
              className="font-heading text-[15px] leading-snug font-semibold text-foreground"
            >
              {tx('نوبت‌ها', 'Turns')}
            </h2>
            <CardDescription>
              {tx(
                'جزئیات اجرا، گام‌ها، ابزارها و مصرف توکن در هر نوبت',
                'Run details, steps, tools and token use per turn',
              )}
            </CardDescription>
          </div>
          <Badge variant="secondary" className="tabular-nums">
            {number(s.turns.length)}{' '}
            {tx('نوبت', s.turns.length === 1 ? 'turn' : 'turns')}
          </Badge>
        </CardHeader>
        {s.turns.length ? (
          <Table className="text-start text-sm">
            <TableHeader>
              <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
                {[
                  tx('نوبت', 'Turn'),
                  tx('مدت', 'Duration'),
                  tx('گام‌ها', 'Steps'),
                  tx('ابزارها', 'Tools'),
                  tx('توکن‌ها', 'Tokens'),
                  tx('هزینه', 'Cost'),
                  tx('پایان', 'End'),
                ].map((label) => (
                  <TableHead
                    key={label}
                    className="h-9 px-3 text-start text-xs font-medium text-muted-foreground"
                  >
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {s.turns.map((turn) => (
                <TableRow
                  key={turn.turn}
                  className="border-border/70 text-muted-foreground transition-colors hover:bg-muted/50"
                >
                  <TableCell className="px-3 py-2.5 font-medium text-foreground tabular-nums">
                    {number(turn.turn)}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 whitespace-nowrap tabular-nums">
                    {formatClock(turn.durationMs)}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 tabular-nums">
                    {number(turn.steps)}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 whitespace-normal">
                    {Object.entries(turn.toolCalls)
                      .map(
                        ([name, count]) =>
                          `${toolNameLabel(name)}: ${number(count)}`,
                      )
                      .join(tx('، ', ', '))}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 whitespace-nowrap tabular-nums">
                    {number(turn.inputTokens)} / {number(turn.outputTokens)}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 whitespace-nowrap tabular-nums">
                    {formatCostLocal(turn.cost)}
                  </TableCell>
                  <TableCell className="px-3 py-2.5 whitespace-nowrap">
                    {stopReasonLabel(turn.stopReason)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-4">
            <EmptyState
              size="sm"
              title={tx(
                'این جلسه هنوز نوبتی ندارد.',
                'This session has no turns yet.',
              )}
            />
          </div>
        )}
      </Card>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border py-4">
          <div className="space-y-0.5">
            <h2
              data-slot="card-title"
              className="font-heading text-[15px] leading-snug font-semibold text-foreground"
            >
              {tx('خطاهای دیده‌شده', 'Errors seen')}
            </h2>
            <CardDescription>
              {tx(
                'خطاهای ساخت، اجرا یا بررسی طراحی در طول این جلسه',
                'Build, runtime or design-check errors during this session',
              )}
            </CardDescription>
          </div>
          {errors.length > 0 && (
            <Badge variant="destructive" className="tabular-nums">
              {number(errors.length)}{' '}
              {tx('خطا', errors.length === 1 ? 'error' : 'errors')}
            </Badge>
          )}
        </CardHeader>
        {errors.length ? (
          <ul className="divide-y divide-border/70">
            {errors.map((e) => (
              <li key={e} className="flex items-start gap-2.5 px-4 py-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-destructive/10 text-destructive"
                >
                  <Icon name="circle-alert" size={14} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-foreground">
                    {errorKindLabel(e)}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-0.5 font-mono text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {e.replace(/^design:\s*/, '')}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-4">
            <EmptyState
              size="sm"
              title={tx('خطایی ثبت نشده است.', 'No errors recorded.')}
            />
          </div>
        )}
      </Card>
    </div>
  )
}
