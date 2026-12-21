import { queryOptions } from '@tanstack/react-query'

import type { SessionMetrics } from '../../shared/protocol'

import { api } from './api'

// The shell's server reads, as TanStack Query options (the same pattern as a Ravand module's api.ts).
export const modelsQuery = queryOptions({
  queryKey: ['models'],
  queryFn: () => api.models(),
  staleTime: Infinity,
})

export const sessionsQuery = queryOptions({
  queryKey: ['sessions'],
  queryFn: () => api.sessions(),
  // Poll while a run is going; otherwise refresh when the window regains focus.
  refetchInterval: (query) =>
    query.state.data?.some((s) => s.running) ? 5000 : false,
  refetchOnWindowFocus: true,
})

export const metricsQuery = (id?: string) =>
  queryOptions({
    queryKey: ['metrics', id ?? null],
    queryFn: (): Promise<SessionMetrics[] | SessionMetrics> =>
      id ? api.metricsOf(id) : api.metrics(),
    retry: false,
  })
