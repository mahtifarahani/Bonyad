import { useSyncExternalStore } from 'react'

import { localeDirection } from '@bonyad/ui/lib/locale'
import * as z from 'zod'

export type Locale = 'fa' | 'en'
export type Direction = 'rtl' | 'ltr'

const STORAGE_KEY = 'bonyad-demo-locale'

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'fa'
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'en' || saved === 'fa') return saved
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 'fa'
}

let currentLocale: Locale = readInitialLocale()
const listeners = new Set<() => void>()

export function applyLocaleSideEffects(locale: Locale) {
  const dir: Direction = localeDirection(locale)
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
  }
  z.config(locale === 'fa' ? z.locales.fa() : z.locales.en())
}

// Synchronise document and zod locale on module load.
applyLocaleSideEffects(currentLocale)

export function getLocale(): Locale {
  return currentLocale
}

export function getDirection(locale: Locale = currentLocale): Direction {
  return localeDirection(locale)
}

export function setDemoLocale(next: Locale) {
  if (next === currentLocale) return
  currentLocale = next
  applyLocaleSideEffects(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Ignore storage access errors.
  }
  for (const listener of listeners) listener()
}

export function toggleDemoLocale() {
  setDemoLocale(currentLocale === 'fa' ? 'en' : 'fa')
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDemoLocale() {
  const locale = useSyncExternalStore<Locale>(subscribe, getLocale, () => 'fa')
  const dir: Direction = localeDirection(locale)
  return {
    locale,
    dir,
    isRtl: dir === 'rtl',
    setLocale: setDemoLocale,
    toggleLocale: toggleDemoLocale,
  }
}

/** Pick the Persian or English value for the active locale. */
export function pick<T>(locale: Locale, values: { fa: T; en: T }): T {
  return values[locale]
}

const ROUTE_TITLES = {
  dashboard: { fa: 'داشبورد', en: 'Dashboard' },
  orders: { fa: 'سفارش‌ها', en: 'Orders' },
  orderNew: { fa: 'سفارش جدید', en: 'New Order' },
  orderDetail: { fa: 'سفارش', en: 'Order' },
  orderSummary: { fa: 'خلاصه', en: 'Summary' },
  orderItems: { fa: 'اقلام', en: 'Items' },
  orderEdit: { fa: 'ویرایش', en: 'Edit' },
  customers: { fa: 'مشتریان', en: 'Customers' },
  customerDetail: { fa: 'مشتری', en: 'Customer' },
  customerOverview: { fa: 'نمای کلی', en: 'Overview' },
  customerOrders: { fa: 'سفارش‌ها', en: 'Orders' },
  products: { fa: 'محصولات', en: 'Products' },
  logs: { fa: 'لاگ‌ها', en: 'Logs' },
  reports: { fa: 'گزارش‌ها', en: 'Reports' },
  settings: { fa: 'تنظیمات', en: 'Settings' },
} as const satisfies Record<string, { fa: string; en: string }>

export type RouteTitleKey = keyof typeof ROUTE_TITLES

/** Dynamic route title for TanStack Router `staticData` getters. */
export function routeTitle(key: RouteTitleKey): string {
  return ROUTE_TITLES[key][currentLocale]
}
