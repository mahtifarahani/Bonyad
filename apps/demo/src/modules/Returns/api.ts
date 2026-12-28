import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'
import type { Order } from '@/modules/Orders/types'
import { getLocale } from '@/modules/Panel/i18n'

import { getReturnsMessages } from './messages'
import type { ReturnInput } from './modules/Create/schemas'
import type { ReturnRequest, ReturnsListResponse } from './types'

export const returnKeys = {
  all: ['returns'] as const,
  list: (tab: 'queue' | 'done') => [...returnKeys.all, 'list', tab] as const,
  orders: (text: string) => [...returnKeys.all, 'orders', text] as const,
}

export const returnsQuery = (tab: 'queue' | 'done') =>
  queryOptions({
    queryKey: returnKeys.list(tab),
    queryFn: ({ signal }) =>
      request<ReturnsListResponse>(`/api/returns?tab=${tab}`, { signal }),
  })

/** Only a shipped order can come back. */
export const returnableOrdersQuery = (text: string) =>
  queryOptions({
    queryKey: returnKeys.orders(text),
    queryFn: async ({ signal }) => {
      const params = new URLSearchParams({ status: 'shipped', size: '20' })
      if (text.trim()) params.set('q', text.trim())
      const { items } = await request<{ items: Order[] }>(
        `/api/orders?${params}`,
        { signal },
      )
      return items
    },
  })

export const createReturn = () =>
  mutationOptions({
    mutationFn: (input: ReturnInput) =>
      request<ReturnRequest>('/api/returns', { method: 'POST', json: input }),
    meta: {
      successMessage: getReturnsMessages(getLocale()).form.success,
      invalidates: [returnKeys.all],
    },
  })

export const approveReturn = () =>
  mutationOptions({
    mutationFn: ({
      id,
      refundAmount,
      note,
    }: {
      id: string
      refundAmount: number
      note?: string
    }) =>
      request<ReturnRequest>(`/api/returns/${id}/approve`, {
        method: 'POST',
        json: { refundAmount, note },
      }),
    meta: {
      successMessage: getReturnsMessages(getLocale()).approveDialog.success,
      invalidates: [returnKeys.all],
    },
  })

export const rejectReturn = () =>
  mutationOptions({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      request<ReturnRequest>(`/api/returns/${id}/reject`, {
        method: 'POST',
        json: { reason },
      }),
    meta: {
      successMessage: getReturnsMessages(getLocale()).rejectDialog.success,
      invalidates: [returnKeys.all],
    },
  })
