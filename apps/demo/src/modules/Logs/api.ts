import { parseDateRange } from '@bonyad/ravand/table'
import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { LogsSearch } from './schemas'
import type { LogRecord } from './types'

export const logKeys = {
  all: ['logs'] as const,
  list: (search: Omit<LogsSearch, 'event'>) =>
    [...logKeys.all, 'list', search] as const,
  detail: (id: number) => [...logKeys.all, 'detail', id] as const,
}

export const logsQuery = (search: LogsSearch) => {
  const { event: _event, ...listSearch } = search
  const range = parseDateRange(listSearch.createdAt)
  return queryOptions({
    queryKey: logKeys.list(listSearch),
    queryFn: ({ signal }) =>
      request<{
        items: LogRecord[]
        nextCursor: string | null
        prevCursor: string | null
      }>(
        `/api/logs?${toSearchParams({
          cursor: listSearch.cursor,
          size: listSearch.pageSize,
          level: listSearch.level,
          source: listSearch.source?.join(','),
          q: listSearch.q,
          created_from: range?.from,
          created_to: range?.to,
        })}`,
        { signal },
      ),
  })
}

export const logDetailQuery = (id: number) =>
  queryOptions({
    queryKey: logKeys.detail(id),
    queryFn: ({ signal }) => request<LogRecord>(`/api/logs/${id}`, { signal }),
  })
