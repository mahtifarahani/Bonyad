import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { DashboardData, DashboardRange } from './types'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (range: DashboardRange) => [...dashboardKeys.all, range] as const,
}

export const dashboardQuery = (range: DashboardRange) =>
  queryOptions({
    queryKey: dashboardKeys.summary(range),
    queryFn: () =>
      request<DashboardData>(`/api/dashboard?${toSearchParams({ range })}`),
  })
