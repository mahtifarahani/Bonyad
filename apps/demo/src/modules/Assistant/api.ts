import { queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import type { Order, OrderStatus } from '@/modules/Orders/types'

export interface OrderTotals {
  count: number
  /** Without the cancelled orders. */
  revenue: number
  points: { key: string; count: number; revenue: number }[]
}

export interface WaitingOrders {
  items: Order[]
  total: number
}

export const assistantKeys = {
  all: ['assistant'] as const,
  totals: (params: { from: string; to: string; by?: string }) =>
    [...assistantKeys.all, 'totals', params] as const,
  waiting: () => [...assistantKeys.all, 'waiting'] as const,
  orderByCode: (code: string) => [...assistantKeys.all, 'order', code] as const,
}

export const orderTotalsQuery = (params: {
  from: string
  to: string
  by?: string
}) =>
  queryOptions({
    queryKey: assistantKeys.totals(params),
    queryFn: ({ signal }) =>
      request<OrderTotals>(
        `/api/orders/totals?${toSearchParams({
          created_from: params.from,
          created_to: params.to,
          by: params.by,
        })}`,
        { signal },
      ),
  })

export const waitingOrdersQuery = () =>
  queryOptions({
    queryKey: assistantKeys.waiting(),
    queryFn: ({ signal }) =>
      request<WaitingOrders>(
        `/api/orders?${toSearchParams({
          status: 'pending' satisfies OrderStatus,
          sort: 'createdAt.asc',
          size: 5,
        })}`,
        { signal },
      ),
  })

/** The order with exactly this code. The code comes from the model, so it may match nothing. */
export const orderByCodeQuery = (code: string) =>
  queryOptions({
    queryKey: assistantKeys.orderByCode(code),
    queryFn: async ({ signal }) => {
      const { items } = await request<WaitingOrders>(
        `/api/orders?${toSearchParams({ q: code, size: 5 })}`,
        { signal },
      )
      return (
        items.find((o) => o.code.toLowerCase() === code.toLowerCase()) ?? null
      )
    },
  })
