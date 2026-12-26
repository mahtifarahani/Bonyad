import { parseDateRange } from '@bonyad/ravand/table'
import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import type { Locale } from '@/modules/Panel/i18n'

import type { ReportsSearch } from './schemas'
import type { ReportsData } from './types'

export const reportsKeys = {
  all: ['reports'] as const,
  detail: (
    params: { preset?: string; from?: string; to?: string },
    locale: Locale,
  ) => [...reportsKeys.all, params, locale] as const,
}

export const reportsQuery = (
  search: Pick<ReportsSearch, 'preset' | 'range'>,
  locale: Locale,
) => {
  const parsed = parseDateRange(search.range)
  const params = parsed
    ? { from: parsed.from, to: parsed.to }
    : { preset: search.preset ?? '6m' }

  return queryOptions({
    queryKey: reportsKeys.detail(params, locale),
    queryFn: ({ signal }) =>
      request<ReportsData>(`/api/reports?${toSearchParams(params)}`, {
        signal,
      }),
  })
}
