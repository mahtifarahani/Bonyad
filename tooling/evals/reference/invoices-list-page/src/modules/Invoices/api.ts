import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { InvoicesSearch } from './schemas'
import type { Invoice } from './types'

export const invoicesQuery = (search: InvoicesSearch) =>
  queryOptions({
    queryKey: ['invoices', search],
    queryFn: ({ signal }) =>
      request<{ items: Invoice[]; total: number }>(
        `/api/invoices?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          q: search.q,
          status: search.status?.join(','),
        })}`,
        { signal },
      ),
  })
