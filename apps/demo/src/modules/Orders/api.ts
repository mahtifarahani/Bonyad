import { parseDateRange } from '@bonyad/ravand/table'
import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { OrdersSearch } from './schemas'
import type { Order } from './types'

// The only file that touches the data source. Pages and forms use these options.

export type OrderInput = Omit<Order, 'id'>

export const ordersKeys = {
  all: ['orders'] as const,
  list: (search: OrdersSearch) => ['orders', 'list', search] as const,
  detail: (id: string) => ['orders', 'detail', id] as const,
}

/** The list's URL state → the API's parameters: the one typed place that maps them. */
export const ordersQuery = (search: OrdersSearch) =>
  queryOptions({
    queryKey: ordersKeys.list(search),
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      const [field, dir] = search.sort?.startsWith('-')
        ? [search.sort.slice(1), 'desc']
        : [search.sort, 'asc']
      return request<{ items: Order[]; total: number }>(
        `/api/orders?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: field && `${field}.${dir}`,
          q: search.q,
          status: search.status?.join(','),
          created_from: created?.from,
          created_to: created?.to,
        })}`,
        { signal },
      )
    },
  })

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: ordersKeys.detail(id),
    queryFn: ({ signal }) => request<Order>(`/api/orders/${id}`, { signal }),
  })

/** Create (no id) or update an order; toasts and refreshes every orders query on success. */
export const saveOrder = (id?: string) =>
  mutationOptions({
    mutationFn: (input: OrderInput) =>
      id
        ? request<Order>(`/api/orders/${id}`, { method: 'PUT', json: input })
        : request<Order>('/api/orders', { method: 'POST', json: input }),
    meta: {
      successMessage: id ? 'سفارش ویرایش شد.' : 'سفارش ثبت شد.',
      invalidates: [ordersKeys.all],
    },
  })

export const removeOrder = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/orders/${id}`, { method: 'DELETE' }),
    meta: { successMessage: 'سفارش حذف شد.', invalidates: [ordersKeys.all] },
  })

export const removeOrders = () =>
  mutationOptions({
    mutationFn: (ids: string[]) =>
      request<void>('/api/orders/bulk-delete', {
        method: 'POST',
        json: { ids },
      }),
    meta: {
      successMessage: 'سفارش‌ها حذف شدند.',
      invalidates: [ordersKeys.all],
    },
  })
