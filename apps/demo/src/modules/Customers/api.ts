import { parseDateRange } from '@bonyad/ravand/table'
import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { customerMessages } from './messages'
import type { CustomersSearch } from './schemas'
import type { Customer } from './types'

// The only file that touches the data source. Pages and forms use these options.

export type CustomerInput = Omit<
  Customer,
  'id' | 'ordersCount' | 'totalSpent' | 'joinedAt'
>

/** The orders the customer's overview and orders tab list. */
export interface CustomerOrder {
  id: string
  code: string
  status: string
  total: number
  createdAt: string
  items?: { qty: number }[]
}

export const customersKeys = {
  all: ['customers'] as const,
  list: (search: CustomersSearch) => ['customers', 'list', search] as const,
  detail: (id: string) => ['customers', 'detail', id] as const,
  orders: (id: string) => ['customers', 'detail', id, 'orders'] as const,
}

/** The list's URL state → the API's parameters: the one typed place that maps them. */
export const customersQuery = (search: CustomersSearch) =>
  queryOptions({
    queryKey: customersKeys.list(search),
    queryFn: ({ signal }) => {
      const joined = parseDateRange(search.joinedAt)
      const [field, dir] = search.sort?.startsWith('-')
        ? [search.sort.slice(1), 'desc']
        : [search.sort, 'asc']
      return request<{ items: Customer[]; total: number }>(
        `/api/customers?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: field && `${field}.${dir}`,
          q: search.q,
          tier: search.tier?.join(','),
          active: search.active,
          joined_from: joined?.from,
          joined_to: joined?.to,
        })}`,
        { signal },
      )
    },
  })

export const customerQuery = (id: string) =>
  queryOptions({
    queryKey: customersKeys.detail(id),
    queryFn: ({ signal }) =>
      request<Customer>(`/api/customers/${id}`, { signal }),
  })

export const customerOrdersQuery = (id: string) =>
  queryOptions({
    queryKey: customersKeys.orders(id),
    queryFn: ({ signal }) =>
      request<CustomerOrder[]>(`/api/customers/${id}/orders`, { signal }),
  })

/** Create (no id) or update a customer; toasts and refreshes every customers query on success. */
export const saveCustomer = (id?: string) =>
  mutationOptions({
    mutationFn: (input: CustomerInput) =>
      id
        ? request<Customer>(`/api/customers/${id}`, {
            method: 'PUT',
            json: input,
          })
        : request<Customer>('/api/customers', { method: 'POST', json: input }),
    meta: {
      successMessage: id
        ? customerMessages[getLocale()].updated
        : customerMessages[getLocale()].created,
      invalidates: [customersKeys.all],
    },
  })

export const removeCustomer = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/customers/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: customerMessages[getLocale()].removed,
      invalidates: [customersKeys.all],
    },
  })

export const removeCustomers = () =>
  mutationOptions({
    mutationFn: (ids: string[]) =>
      request<void>('/api/customers/bulk-delete', {
        method: 'POST',
        json: { ids },
      }),
    meta: {
      successMessage: customerMessages[getLocale()].removedMany,
      invalidates: [customersKeys.all],
    },
  })
