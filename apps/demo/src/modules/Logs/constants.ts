import type { BadgeProps } from '@bonyad/ui/badge'

import type { LogLevel, LogSource } from './types'

export const LOG_LEVELS = ['info', 'warn', 'error'] as const

export const LOG_SOURCES = [
  'orders',
  'auth',
  'payments',
  'inventory',
  'system',
] as const

export const LOG_LEVEL_COLORS: Record<LogLevel, BadgeProps['color']> = {
  info: 'info',
  warn: 'warning',
  error: 'destructive',
}

export const LOG_LEVEL_LABELS = {
  info: 'اطلاع',
  warn: 'هشدار',
  error: 'خطا',
} as const satisfies Record<LogLevel, string>

export const LOG_LEVEL_LABELS_BY_LOCALE = {
  fa: LOG_LEVEL_LABELS,
  en: { info: 'Info', warn: 'Warning', error: 'Error' },
} as const satisfies Record<'fa' | 'en', Record<LogLevel, string>>

export const LOG_SOURCE_LABELS = {
  orders: 'سفارش‌ها',
  auth: 'احراز هویت',
  payments: 'پرداخت‌ها',
  inventory: 'موجودی',
  system: 'سیستم',
} as const satisfies Record<LogSource, string>

export const LOG_SOURCE_LABELS_BY_LOCALE = {
  fa: LOG_SOURCE_LABELS,
  en: {
    orders: 'Orders',
    auth: 'Authentication',
    payments: 'Payments',
    inventory: 'Inventory',
    system: 'System',
  },
} as const satisfies Record<'fa' | 'en', Record<LogSource, string>>
