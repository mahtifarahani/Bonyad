import type { Locale } from '@/modules/Panel/i18n'

export const notificationsMessages = {
  fa: {
    title: 'اعلان‌ها',
    description: 'رویدادهای مهم سفارش‌ها، مرجوعی‌ها و موجودی انبار.',
    buttonLabel: 'اعلان‌ها',
    buttonLabelUnread: (count: string) => `اعلان‌ها (${count} خوانده‌نشده)`,
    markAllRead: 'همه خوانده شد',
    markOneRead: 'علامت‌گذاری به‌عنوان خوانده‌شده',
    markOneReadItem: (title: string) =>
      `علامت‌گذاری «${title}» به‌عنوان خوانده‌شده`,
    filterLabel: 'فیلتر اعلان‌ها',
    filterAll: 'همه',
    filterUnread: 'خوانده‌نشده',
    groups: {
      today: 'امروز',
      yesterday: 'دیروز',
      earlier: 'روزهای گذشته',
    },
    emptyAllTitle: 'اعلانی وجود ندارد',
    emptyAllDesc: 'وقتی سفارش یا مرجوعی تازه‌ای برسد اینجا نمایش داده می‌شود.',
    emptyUnreadTitle: 'همهٔ اعلان‌ها خوانده شده‌اند',
    emptyUnreadDesc: 'اعلان خوانده‌نشده‌ای باقی نمانده است.',
    retry: 'تلاش دوباره',
  },
  en: {
    title: 'Notifications',
    description: 'Recent updates from orders, returns, and inventory.',
    buttonLabel: 'Notifications',
    buttonLabelUnread: (count: string) => `Notifications (${count} unread)`,
    markAllRead: 'Mark all read',
    markOneRead: 'Mark as read',
    markOneReadItem: (title: string) => `Mark “${title}” as read`,
    filterLabel: 'Filter notifications',
    filterAll: 'All',
    filterUnread: 'Unread',
    groups: {
      today: 'Today',
      yesterday: 'Yesterday',
      earlier: 'Earlier',
    },
    emptyAllTitle: 'No notifications yet',
    emptyAllDesc: 'Order, return, and inventory alerts will show up here.',
    emptyUnreadTitle: 'All caught up',
    emptyUnreadDesc: 'You have no unread notifications.',
    retry: 'Try again',
  },
} as const

export const getNotificationsMessages = (locale: Locale) =>
  notificationsMessages[locale]
