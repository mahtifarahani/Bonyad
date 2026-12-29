'use client'

import { use, useMemo } from 'react'

import { useLocale } from '@bonyad/ui/locale'

import {
  createRavandStrings,
  type RavandStrings,
  RavandStringsContext,
} from '../strings'

/**
 * Ravand's strings and number/date formatting for the current panel: from `RavandProvider`
 * (its `locale`, plus its `strings` overrides). Outside a `RavandProvider` it follows ui's
 * `LocaleProvider`, and is English otherwise. Use it in your own panel components to match Ravand's
 * language.
 * `formatDate(value, options)` takes `Intl.DateTimeFormatOptions` (not `DateCell`'s `withTime`).
 *
 * @example
 * const t = useRavandStrings()
 * <Button>{t.save}</Button>
 * <span>{t.formatMoney(order.total)}</span> // '۱٬۲۵۰٬۰۰۰ تومان' (fa-IR) · '1.250.000,00 €' (de-DE, EUR)
 * <span>{t.formatDate(order.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</span>
 */
export function useRavandStrings(): RavandStrings {
  const own = use(RavandStringsContext)
  const { locale, currency } = useLocale()
  return useMemo(
    () => own ?? createRavandStrings(locale, { currency }),
    [own, locale, currency],
  )
}
