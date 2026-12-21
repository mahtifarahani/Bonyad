import type { Locale } from '@/modules/Panel/i18n'

import type { CustomerTier } from './types'

export const CUSTOMER_TIER_LABELS_BY_LOCALE: Record<
  Locale,
  Record<CustomerTier, string>
> = {
  fa: { vip: 'ویژه', regular: 'عادی', new: 'جدید' },
  en: { vip: 'VIP', regular: 'Regular', new: 'New' },
}

export const CUSTOMER_TIERS = Object.keys(
  CUSTOMER_TIER_LABELS_BY_LOCALE.fa,
) as [CustomerTier, ...CustomerTier[]]

/** Badge variants per tier (Bonyad has no status colours; see the spec §3.3). */
export const CUSTOMER_TIER_VARIANTS = {
  vip: 'default',
  regular: 'secondary',
  new: 'outline',
} as const satisfies Record<CustomerTier, string>

/** Cities a customer can live in; `fa` is the stored value of `Customer.city`. */
export const CUSTOMER_CITIES = [
  { fa: 'تهران', en: 'Tehran' },
  { fa: 'اصفهان', en: 'Isfahan' },
  { fa: 'شیراز', en: 'Shiraz' },
  { fa: 'مشهد', en: 'Mashhad' },
  { fa: 'تبریز', en: 'Tabriz' },
  { fa: 'کرج', en: 'Karaj' },
] as const

/** Stored city (Persian) → label, for a `Combobox`. */
export const customerCityOptions = (locale: Locale): Record<string, string> =>
  Object.fromEntries(CUSTOMER_CITIES.map((city) => [city.fa, city[locale]]))

/** Order status labels for the customer's orders tab (the Orders module owns the rest). */
export const CUSTOMER_ORDER_STATUS_LABELS: Record<
  Locale,
  Record<string, string>
> = {
  fa: {
    pending: 'در انتظار',
    paid: 'پرداخت‌شده',
    shipped: 'ارسال‌شده',
    cancelled: 'لغوشده',
  },
  en: {
    pending: 'Pending',
    paid: 'Paid',
    shipped: 'Shipped',
    cancelled: 'Cancelled',
  },
}

export const CUSTOMER_ORDER_STATUS_VARIANTS = {
  pending: 'outline',
  paid: 'secondary',
  shipped: 'default',
  cancelled: 'destructive',
} as const
