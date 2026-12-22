import { use } from 'react'

import { useUiStrings } from '@bonyad/ui/lib/ui-strings'

import {
  enRavandStrings,
  faRavandStrings,
  type RavandStrings,
  RavandStringsContext,
} from '../strings'

/**
 * Ravand's strings and number/date formatting for the current panel: from `RavandProvider`
 * (Persian for `dir="rtl"`, English for `dir="ltr"`, plus its `strings` overrides). Outside a
 * `RavandProvider` it follows ui's `DirectionProvider` (English inside `direction="ltr"`), and is
 * Persian otherwise. Use it in your own panel components to match Ravand's language.
 * `formatDate(value, options)` takes `Intl.DateTimeFormatOptions` (not `DateCell`'s `withTime`).
 *
 * @example
 * const t = useRavandStrings()
 * <Button>{t.save}</Button>
 * <span>{t.formatMoney(order.total)}</span> // '۱٬۲۵۰٬۰۰۰ تومان' (rtl) · '1,250,000 Toman' (ltr)
 * <span>{t.formatDate(order.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</span>
 */
export function useRavandStrings(): RavandStrings {
  const own = use(RavandStringsContext)
  const ui = useUiStrings()
  if (own) return own
  // ui's DirectionProvider gives English strings to `direction="ltr"`.
  return ui.Close === 'Close' ? enRavandStrings : faRavandStrings
}
