import type { SessionMetrics } from '../../shared/protocol.ts'
import type { SortKey } from './format'

import { useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'

import { Icon } from '@/components/Icon/Icon'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'

import { number, sortSessions, totals } from './format'
import { sessionSummary } from './summary'

export default function MetricsTable({
  sessions,
  emptyMessage,
}: {
  sessions: SessionMetrics[]
  emptyMessage: string
}) {
  const navigate = useNavigate()
  const [sort, setSort] = useState<SortKey>('createdAt')
  const [dir, setDir] = useState<'asc' | 'desc'>('desc')
  const rows = sortSessions(sessions, sort, dir)
  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground">
        {number(rows.length)} جلسه
      </p>
      <div className="overflow-hidden rounded-lg border border-border">
        <Table
          data-testid="metrics-table"
          className="text-start text-sm whitespace-nowrap"
        >
          <TableHeader>
            <TableRow className="border-input hover:bg-transparent">
              {sessionSummary.map(({ key: name, label, sort: key }) => (
                <TableHead
                  key={name}
                  className="h-9 px-3 text-start text-xs font-normal text-muted-foreground"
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
                      className="inline-flex items-center gap-1"
                      onClick={() => {
                        if (key === sort) setDir(dir === 'asc' ? 'desc' : 'asc')
                        else {
                          setSort(key)
                          setDir('asc')
                        }
                      }}
                    >
                      {label}
                      {key === sort && (
                        <Icon
                          name={dir === 'asc' ? 'chevron-up' : 'chevron-down'}
                          size={12}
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
                  className="h-10 cursor-pointer border-border transition-none"
                  onClick={(event) => {
                    if (!(event.target as Element).closest('a'))
                      void navigate({ to: path })
                  }}
                >
                  {sessionSummary.map(({ key, value }) => {
                    const text = value(s, t)
                    return key === 'createdAt' ? (
                      <TableCell key={key} className="px-3 py-0">
                        <Link
                          className="font-medium text-foreground hover:underline"
                          to={path}
                        >
                          {text}
                        </Link>
                      </TableCell>
                    ) : (
                      <TableCell
                        key={key}
                        className={`px-3 py-0 ${text === '—' ? 'text-muted-foreground' : 'text-muted-foreground'}`}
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
          <p className="flex h-11 items-center px-3 text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        )}
      </div>
    </>
  )
}
