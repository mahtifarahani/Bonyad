import { queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'

import type { ReportsData } from './types'

export const reportsKeys = {
  all: ['reports'] as const,
}

export const reportsQuery = () =>
  queryOptions({
    queryKey: reportsKeys.all,
    queryFn: () => request<ReportsData>('/api/reports'),
  })
