import { parseDateRange } from '@bonyad/ravand/table'
import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { LogEntry } from '@/mocks/db'

import type { LogsSearch } from './schemas'

export const logsQuery = (search: LogsSearch) =>
  queryOptions({
    queryKey: ['logs', 'list', search],
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      return request<{
        items: LogEntry[]
        nextCursor: string | null
        prevCursor: string | null
      }>(
        `/api/logs?${toSearchParams({
          cursor: search.cursor,
          size: search.pageSize,
          level: search.level,
          created_from: created?.from,
          created_to: created?.to,
        })}`,
        { signal },
      )
    },
  })
