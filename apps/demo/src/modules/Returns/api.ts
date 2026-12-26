import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { getReturnsMessages } from './messages'
import type { ReturnRequest, ReturnsListResponse } from './types'

export const returnKeys = {
  all: ['returns'] as const,
  list: (tab: 'queue' | 'done') => [...returnKeys.all, 'list', tab] as const,
}

export const returnsQuery = (tab: 'queue' | 'done') =>
  queryOptions({
    queryKey: returnKeys.list(tab),
    queryFn: ({ signal }) =>
      request<ReturnsListResponse>(`/api/returns?tab=${tab}`, { signal }),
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
