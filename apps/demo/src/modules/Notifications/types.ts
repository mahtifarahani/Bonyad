export type NotificationKind = 'order' | 'return' | 'product'
export type NotificationDayGroup = 'today' | 'yesterday' | 'earlier'

export interface NotificationItem {
  id: string
  kind: NotificationKind
  titleFa: string
  titleEn: string
  bodyFa: string
  bodyEn: string
  createdAt: string
  group: NotificationDayGroup
  read: boolean
  target:
    | { type: 'order'; id: string }
    | { type: 'return'; id: string }
    | { type: 'product'; query: string }
}

export interface NotificationsResponse {
  items: NotificationItem[]
  unreadCount: number
}
