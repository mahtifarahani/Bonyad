import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request, toSearchParams } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { getDiscountsMessages } from './messages'
import type { DiscountsSearch } from './schemas'
import type { Discount, DiscountPayload, DiscountProductOption } from './types'

export const discountKeys = {
  all: ['discounts'] as const,
  lists: () => [...discountKeys.all, 'list'] as const,
  list: (search: DiscountsSearch) => [...discountKeys.lists(), search] as const,
  detail: (id: string) => [...discountKeys.all, 'detail', id] as const,
  products: (q: string) => [...discountKeys.all, 'products', q] as const,
}

export interface DiscountsListResponse {
  items: Discount[]
  total: number
}

export const discountsQuery = (search: DiscountsSearch) => {
  const sort = search.sort
    ? `${search.sort.replace(/^-/, '')}.${search.sort.startsWith('-') ? 'desc' : 'asc'}`
    : undefined
  return queryOptions({
    queryKey: discountKeys.list(search),
    queryFn: ({ signal }) =>
      request<DiscountsListResponse>(
        `/api/discounts?${toSearchParams({
          page: search.page,
          size: search.pageSize,
          sort,
          status: search.status?.join(','),
          type: search.type,
          q: search.q,
        })}`,
        { signal },
      ),
  })
}

export const discountQuery = (id: string) =>
  queryOptions({
    queryKey: discountKeys.detail(id),
    queryFn: ({ signal }) =>
      request<Discount>(`/api/discounts/${id}`, { signal }),
  })

export const discountProductsQuery = (text: string) =>
  queryOptions({
    queryKey: discountKeys.products(text),
    queryFn: ({ signal }) =>
      request<DiscountProductOption[]>(
        `/api/discounts/products?${toSearchParams({ q: text || undefined })}`,
        { signal },
      ),
  })

export const createDiscount = () =>
  mutationOptions({
    mutationFn: (json: DiscountPayload) =>
      request<Discount>('/api/discounts', { method: 'POST', json }),
    meta: {
      successMessage: getDiscountsMessages(getLocale()).form.created,
      invalidates: [discountKeys.lists()],
    },
  })

export const updateDiscount = (id: string) =>
  mutationOptions({
    mutationFn: (json: DiscountPayload) =>
      request<Discount>(`/api/discounts/${id}`, { method: 'PUT', json }),
    meta: {
      successMessage: getDiscountsMessages(getLocale()).form.updated,
      invalidates: [discountKeys.lists(), discountKeys.detail(id)],
    },
  })

export const toggleDiscount = () =>
  mutationOptions({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      request<Discount>(`/api/discounts/${id}/toggle`, {
        method: 'PATCH',
        json: { enabled },
      }),
  })

export const removeDiscount = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/discounts/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: getDiscountsMessages(getLocale()).form.deleted,
      invalidates: [discountKeys.lists()],
    },
  })
