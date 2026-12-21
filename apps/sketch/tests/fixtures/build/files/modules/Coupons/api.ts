import { queryOptions } from '@tanstack/react-query'

import { listCoupons } from '@/mock-api'

import type { CouponsSearch } from './schemas'

// The only file that touches the data source.
export const couponsQuery = (search: CouponsSearch) =>
  queryOptions({
    queryKey: ['coupons', 'list', search],
    queryFn: () =>
      listCoupons({
        page: search.page,
        pageSize: search.pageSize,
        q: search.q,
        status: search.status,
      }),
  })
