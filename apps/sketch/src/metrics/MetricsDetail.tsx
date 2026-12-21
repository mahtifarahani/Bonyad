import type { SessionMetrics } from '../../shared/protocol.ts'

import { toolNameLabel } from '@/chat/tool-meta'
import { stopReasonLabel } from '@/lib/labels'
import { EmptyState } from '@/components/EmptyState/EmptyState'
import { Icon } from '@/components/Icon/Icon'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'

import DetailCharts from './DetailCharts'
import {
  errorKindLabel,
  faCost,
  formatClock,
  number,
  totals,
  visibleErrors,
} from './format'
import { sessionSummary } from './summary'

export default function MetricsDetail({
  session: s,
}: {
  session: SessionMetrics
}) {
  const t = totals(s)
  const errors = visibleErrors(s.errorsHit)
  return (
    <>
      <dl className="grid grid-cols-3 overflow-hidden rounded-lg border border-border">
        {sessionSummary.map(({ key, label, value }, index) => {
          const text = value(s, t)
          return (
            <div
              key={key}
              className={`min-w-0 px-4 py-3 ${index % 3 !== 2 ? 'border-e border-border' : ''} ${index < sessionSummary.length - 3 ? 'border-b border-border' : ''}`}
            >
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd
                className={`mt-1 text-base font-medium ${text === '—' ? 'text-muted-foreground' : 'text-foreground'}`}
              >
                {text}
              </dd>
            </div>
          )
        })}
      </dl>
      <DetailCharts session={s} />
      <h2 className="mt-8 mb-3 text-sm font-semibold text-foreground">
        نوبت‌ها
      </h2>
      <div className="overflow-hidden rounded-lg border border-border">
        {s.turns.length ? (
          <Table className="text-start text-sm">
            <TableHeader>
              <TableRow className="border-input hover:bg-transparent">
                {[
                  'نوبت',
                  'مدت',
                  'گام‌ها',
                  'ابزارها',
                  'توکن‌ها',
                  'هزینه',
                  'پایان',
                ].map((label) => (
                  <TableHead
                    key={label}
                    className="h-9 px-3 text-start text-xs font-normal text-muted-foreground"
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
                  className="h-10 border-border transition-none text-muted-foreground"
                >
                  <TableCell className="px-3 py-2 text-foreground">
                    {number(turn.turn)}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {formatClock(turn.durationMs)}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {number(turn.steps)}
                  </TableCell>
                  <TableCell className="px-3 py-2 whitespace-normal">
                    {Object.entries(turn.toolCalls)
                      .map(
                        ([name, count]) =>
                          `${toolNameLabel(name)}: ${number(count)}`,
                      )
                      .join('، ')}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {number(turn.inputTokens)} / {number(turn.outputTokens)}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {faCost(turn.cost)}
                  </TableCell>
                  <TableCell className="px-3 py-2">
                    {stopReasonLabel(turn.stopReason)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <EmptyState size="sm" title="این جلسه هنوز نوبتی ندارد." />
        )}
      </div>
      <h2 className="mt-8 mb-3 text-sm font-semibold text-foreground">
        خطاهای دیده‌شده
      </h2>
      <div className="overflow-hidden rounded-lg border border-border">
        {errors.length ? (
          <ul>
            {errors.map((e) => (
              <li
                key={e}
                className="flex items-start gap-2 border-b border-border px-3 py-2 last:border-0"
              >
                <Icon
                  name="circle-alert"
                  className="mt-0.5 shrink-0 text-destructive"
                />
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
          <EmptyState size="sm" title="خطایی ثبت نشده است." />
        )}
      </div>
    </>
  )
}
