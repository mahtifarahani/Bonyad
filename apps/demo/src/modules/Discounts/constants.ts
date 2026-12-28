import type { BadgeProps } from '@bonyad/ui/badge'

import type { DiscountStatus, DiscountType, ProductCategory } from './types'

export const DISCOUNT_STATUSES = [
  'active',
  'scheduled',
  'ended',
  'off',
] as const

export const DISCOUNT_TYPES = ['percent', 'fixed'] as const

export const DISCOUNT_CATEGORIES = [
  'books',
  'audio',
  'accessories',
  'stationery',
] as const satisfies readonly ProductCategory[]

export const DISCOUNT_STATUS_COLORS: Record<
  DiscountStatus,
  BadgeProps['color']
> = {
  active: 'success',
  scheduled: 'info',
  ended: 'secondary',
  off: 'warning',
}

export const DISCOUNT_STATUS_LABELS = {
  fa: {
    active: 'فعال',
    scheduled: 'زمان‌بندی‌شده',
    ended: 'پایان‌یافته',
    off: 'خاموش',
  },
  en: {
    active: 'Active',
    scheduled: 'Scheduled',
    ended: 'Ended',
    off: 'Off',
  },
} as const satisfies Record<'fa' | 'en', Record<DiscountStatus, string>>

export const DISCOUNT_TYPE_LABELS = {
  fa: {
    percent: 'درصدی',
    fixed: 'مبلغ ثابت',
  },
  en: {
    percent: 'Percentage',
    fixed: 'Fixed amount',
  },
} as const satisfies Record<'fa' | 'en', Record<DiscountType, string>>

export const DISCOUNT_CATEGORY_LABELS = {
  fa: {
    books: 'کتاب',
    audio: 'صوتی',
    accessories: 'اکسسوری',
    stationery: 'لوازم تحریر',
  },
  en: {
    books: 'Books',
    audio: 'Audio',
    accessories: 'Accessories',
    stationery: 'Stationery',
  },
} as const satisfies Record<'fa' | 'en', Record<ProductCategory, string>>
