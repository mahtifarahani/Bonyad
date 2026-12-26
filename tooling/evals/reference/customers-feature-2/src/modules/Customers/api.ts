import { parseDateRange } from '@bonyad/ravand/table'
import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'

import type { CustomersSearch } from './schemas'
import type { Customer } from './types'

// The only file that touches the data source. Pages and forms use these options.

export const customersKeys = {
  all: ['customers'] as const,
  list: (search: CustomersSearch) => ['customers', 'list', search] as const,
  detail: (id: string) => ['customers', 'detail', id] as const,
}

/** The list's URL state → the API's parameters: the one typed place that maps them. */
export const customersQuery = (search: CustomersSearch) =>
  queryOptions({
    queryKey: customersKeys.list(search),
    queryFn: ({ signal }) => {
      const created = parseDateRange(search.createdAt)
      return request<{ items: Customer[]; total: number }>(
        `/api/customers?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort: search.sort,
          q: search.q,
          status: search.status?.join(','),
          created_from: created?.from,
          created_to: created?.to,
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

export type CustomerInput = Omit<Customer, 'id' | 'createdAt'>

/** Create (no id) or update; toasts and refreshes every customers query on success. */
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
      successMessage: id ? 'مشتری ویرایش شد.' : 'مشتری ثبت شد.',
      invalidates: [customersKeys.all],
    },
  })
