import { mutationOptions, queryOptions } from '@tanstack/react-query'

import { request } from '@/modules/API/client'

import type { NotificationItem, NotificationsResponse } from './types'

export const notificationKeys = {
  all: ['notifications'] as const,
}

export const notificationsQuery = () =>
  queryOptions({
    queryKey: notificationKeys.all,
    queryFn: ({ signal }) =>
      request<NotificationsResponse>('/api/notifications', { signal }),
  })

export const markNotificationRead = () =>
  mutationOptions({
    mutationFn: (id: string) =>
      request<NotificationItem>(`/api/notifications/${id}/read`, {
        method: 'PATCH',
      }),
    meta: {
      invalidates: [notificationKeys.all],
    },
  })

export const markAllNotificationsRead = () =>
  mutationOptions({
    mutationFn: () =>
      request<{ unreadCount: number }>('/api/notifications/read-all', {
        method: 'POST',
      }),
    meta: {
      invalidates: [notificationKeys.all],
    },
  })
