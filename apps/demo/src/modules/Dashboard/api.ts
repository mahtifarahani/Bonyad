import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import type { Locale } from '@/modules/Panel/i18n'

import type { DashboardData, DashboardRange } from './types'

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: (range: DashboardRange, locale: Locale) =>
    [...dashboardKeys.all, range, locale] as const,
}

export const dashboardQuery = (range: DashboardRange, locale: Locale) =>
  queryOptions({
    queryKey: dashboardKeys.summary(range, locale),
    queryFn: ({ signal }) =>
      request<DashboardData>(`/api/dashboard?${toSearchParams({ range })}`, {
        signal,
      }),
  })
