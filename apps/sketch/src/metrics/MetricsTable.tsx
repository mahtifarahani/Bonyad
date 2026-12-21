import type { SessionMetrics } from '../../shared/protocol.ts'
import type { SortKey } from './format'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'

import { Icon } from '@/components/Icon/Icon'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardHeader } from '@bonyad/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import { cn } from 'tailwind-variants'

import { number, sortSessions, totals } from './format'
import { sessionSummary } from './summary'
import { tx } from '@/lib/i18n'

export default function MetricsTable({
  sessions,
  emptyMessage,
  showHeading = true,
}: {
  sessions: SessionMetrics[]
  emptyMessage: string
  showHeading?: boolean
}) {
  const navigate = useNavigate()
  const [sort, setSort] = useState<SortKey>('createdAt')
  const [dir, setDir] = useState<'asc' | 'desc'>('desc')
  const rows = sortSessions(sessions, sort, dir)

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b border-border py-4">
        {showHeading ? (
          <h2
            data-slot="card-title"
            className="font-heading text-[15px] leading-snug font-semibold text-foreground"
          >
            {tx('همهٔ جلسه‌ها', 'All sessions')}
          </h2>
        ) : (
          <span className="font-heading text-[15px] leading-snug font-semibold text-foreground">
            {tx('جلسه‌ها', 'Sessions')}
          </span>
        )}
        <Badge variant="secondary" className="tabular-nums">
          {number(rows.length)}{' '}
          {tx('جلسه', rows.length === 1 ? 'session' : 'sessions')}
        </Badge>
      </CardHeader>
      <Table
        data-testid="metrics-table"
        className="w-full text-start text-xs sm:text-[13px]"
      >
        <TableHeader>
          <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
            {sessionSummary.map(({ key: name, label, sort: key }) => (
              <TableHead
                key={name}
                className="h-auto px-2.5 py-2.5 text-start align-middle text-xs leading-snug font-medium whitespace-normal text-muted-foreground"
                aria-sort={
                  key === sort
                    ? dir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : undefined
                }
              >
                {key ? (
                  <button
                    type="button"
                    className={cn(
                      'inline-flex items-center gap-1 text-start transition-colors hover:text-foreground',
                      key === sort && 'font-semibold text-foreground',
                    )}
                    onClick={() => {
                      if (key === sort) setDir(dir === 'asc' ? 'desc' : 'asc')
                      else {
                        setSort(key)
                        setDir('asc')
                      }
                    }}
                  >
                    <span>{label}</span>
                    {key === sort && (
                      <Icon
                        name={dir === 'asc' ? 'chevron-up' : 'chevron-down'}
                        size={12}
                        className="shrink-0"
                      />
                    )}
                  </button>
                ) : (
                  label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((s) => {
            const t = totals(s)
            const path = `/metrics/${encodeURIComponent(s.sessionId)}`
            return (
              <TableRow
                key={s.sessionId}
                className="cursor-pointer border-border/70 transition-colors hover:bg-muted/50"
                onClick={(event) => {
                  if (!(event.target as Element).closest('a'))
                    void navigate({ to: path })
                }}
              >
                {sessionSummary.map(({ key, value }) => {
                  const text = value(s, t)
                  return key === 'createdAt' ? (
                    <TableCell
                      key={key}
                      className="px-2.5 py-2.5 whitespace-nowrap tabular-nums"
                    >
                      <Link
                        className="font-medium text-foreground hover:text-primary hover:underline"
                        to={path}
                      >
                        {text}
                      </Link>
                    </TableCell>
                  ) : (
                    <TableCell
                      key={key}
                      className={cn(
                        'px-2.5 py-2.5 tabular-nums',
                        key === 'model'
                          ? 'whitespace-normal'
                          : 'whitespace-nowrap',
                        text === '—'
                          ? 'text-muted-foreground/70'
                          : key === 'model'
                            ? 'text-foreground'
                            : 'text-muted-foreground',
                      )}
                    >
                      {text}
                    </TableCell>
                  )
                })}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {!rows.length && (
        <p className="flex items-center justify-center px-4 py-10 text-sm text-muted-foreground">
          {emptyMessage}
        </p>
      )}
    </Card>
  )
}
