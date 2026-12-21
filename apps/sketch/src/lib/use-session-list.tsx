import type { SessionSummary } from '../../shared/protocol'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef } from 'react'

import { sessionsQuery } from './queries'
import { bySessionActivity } from './session-time'

type SessionList = {
  all: SessionSummary[]
  visible: SessionSummary[]
  status: 'loading' | 'ready' | 'error'
  /** When the list last loaded; a refetch with the same chats keeps `all` but moves this. */
  updatedAt: number
  refresh(): void
  patch(id: string, p: Partial<SessionSummary>): void
}

const EMPTY: SessionSummary[] = []

/** The chat list, shared through the query cache: polled while a run is going, refreshed on focus. */
export function useSessionList(): SessionList {
  const queryClient = useQueryClient()
  const { data, status, dataUpdatedAt } = useQuery(sessionsQuery)
  const all = data ?? EMPTY
  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: sessionsQuery.queryKey })
  }, [queryClient])
  const patch = useCallback(
    (id: string, p: Partial<SessionSummary>) => {
      queryClient.setQueryData(sessionsQuery.queryKey, (list) =>
        list?.map((s) => (s.id === id ? { ...s, ...p } : s)),
      )
    },
    [queryClient],
  )
  const visible = useMemo(
    () => all.filter((s) => s.turns > 0).sort(bySessionActivity),
    [all],
  )
  return {
    all,
    visible,
    // Once loaded, a failed refresh keeps the last list.
    status: data ? 'ready' : status === 'error' ? 'error' : 'loading',
    updatedAt: dataUpdatedAt,
    refresh,
    patch,
  }
}

// Refreshes the list when a run starts, ends, is approved or restored; never per event (lastSeq).
export function useRefreshOnRunChange(e: {
  activeTurn: number | null
  endedTurns: number
  approved: boolean
  restored: number
}): void {
  const { refresh } = useSessionList()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    refresh()
  }, [e.activeTurn, e.endedTurns, e.approved, e.restored, refresh])
}
