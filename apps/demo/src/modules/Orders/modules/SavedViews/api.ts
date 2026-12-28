import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'
import { getLocale } from '@/modules/Panel/i18n'

import { getOrdersMessages } from '../../messages'

// Saved views are stored on the backend; the URL stays the single source of truth.

export type SavedViewScope = 'private' | 'shared'

/** A backend-stored saved view: a name for a set of list URL parameters. */
export interface SavedOrderView {
  id: string
  name: string
  nameEn?: string
  scope: SavedViewScope
  isDefault: boolean
  /** Stored URL parameters (filters, sort, relative date preset, hidden columns). */
  params: Record<string, unknown>
}

export interface SaveOrderViewInput {
  name: string
  scope: SavedViewScope
  isDefault: boolean
  params: Record<string, unknown>
}

export const orderViewsKeys = {
  all: ['orders', 'views'] as const,
}

export const orderViewsQuery = () =>
  queryOptions({
    queryKey: orderViewsKeys.all,
    queryFn: ({ signal }) =>
      request<SavedOrderView[]>('/api/orders/views', { signal }),
  })

export const createOrderView = () =>
  mutationOptions({
    mutationFn: (input: SaveOrderViewInput) =>
      request<SavedOrderView>('/api/orders/views', {
        method: 'POST',
        json: input,
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.created,
      invalidates: [orderViewsKeys.all],
    },
  })

export const updateOrderView = () =>
  mutationOptions({
    mutationFn: ({
      id,
      ...input
    }: Partial<SaveOrderViewInput> & { id: string }) =>
      request<SavedOrderView>(`/api/orders/views/${id}`, {
        method: 'PUT',
        json: input,
      }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.updated,
      invalidates: [orderViewsKeys.all],
    },
  })

export const deleteOrderView = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<void>(`/api/orders/views/${id}`, { method: 'DELETE' }),
    meta: {
      successMessage: getOrdersMessages(getLocale()).views.toasts.deleted,
      invalidates: [orderViewsKeys.all],
    },
  })
