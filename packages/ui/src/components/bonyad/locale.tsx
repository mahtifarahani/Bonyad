'use client'

import * as React from 'react'

import { createFormatters, type Formatters, moneyUnit } from '@/lib/locale'
import {
  enUiStrings,
  faUiStrings,
  type UiStrings,
  UiStringsContext,
} from '@/lib/ui-strings'

type LocaleContextValue = Formatters & {
  /** The BCP 47 locale: `en-US`, `fa-IR`, `de-DE`. */
  locale: string
  /** The ISO 4217 currency amounts are in, if the app set one. */
  currency: string | undefined
  /** The unit beside an amount: the currency's symbol, «تومان» in Persian, or nothing. */
  moneyUnit: string | undefined
}

const localeValue = (
  locale: string,
  currency?: string,
): LocaleContextValue => ({
  ...createFormatters(locale, { currency }),
  locale,
  currency,
  moneyUnit: moneyUnit(locale, currency),
})

const LocaleContext = React.createContext(localeValue('en-US'))

type LocaleProviderProps = {
  /**
   * The language, as a BCP 47 locale (`fa-IR`, `en-US`, `de-DE`, `ar-EG`). It brings its digits and
   * its calendar: Jalali for `fa-IR`, Buddhist for `th-TH`, Gregorian for most others, `ar-SA` too.
   * Ask for others in the tag: `fa-IR-u-ca-gregory-nu-latn`. Hijri and Hebrew can't be shown and
   * become Gregorian. Default: the locale around it, `en-US` at the top.
   */
  locale?: string
  /** The ISO 4217 currency of `formatMoney` and `MoneyInput`: `EUR`. In Persian the default is toman. */
  currency?: string
  /**
   * The components' texts in this language. Persian and English come with the package: pass these
   * for another language, or to change a few. A missing one is English.
   */
  strings?: Partial<UiStrings>
  children?: React.ReactNode
}

/**
 * The language of the components inside it: their texts, digits, calendar and currency. It is
 * apart from the reading direction, which is `DirectionProvider`'s: any language works in either
 * direction. Nest one for a region in another language.
 *
 * @example
 * // Persian, right to left
 * <DirectionProvider direction="rtl">
 *   <LocaleProvider locale="fa-IR">
 *     <App />
 *   </LocaleProvider>
 * </DirectionProvider>
 *
 * @example
 * // Another language: its own texts, everything else from the locale
 * <LocaleProvider
 *   locale="de-DE"
 *   currency="EUR"
 *   strings={{ Close: 'Schließen', 'Pick a date': 'Datum wählen' }}
 * >
 *   <App />
 * </LocaleProvider>
 *
 * @example
 * // The user picks the language, and the direction follows it
 * <DirectionProvider direction={localeDirection(locale)}>
 *   <LocaleProvider locale={locale} strings={strings[locale]}>
 *     <App />
 *   </LocaleProvider>
 * </DirectionProvider>
 */
function LocaleProvider({
  locale,
  currency,
  strings,
  children,
}: LocaleProviderProps) {
  const outer = React.use(LocaleContext)
  const outerStrings = React.use(UiStringsContext)
  const ownLocale = locale ?? outer.locale
  const ownCurrency = currency ?? outer.currency

  const value = React.useMemo(
    () => localeValue(ownLocale, ownCurrency),
    [ownLocale, ownCurrency],
  )
  const base =
    locale === undefined || locale === outer.locale
      ? outerStrings
      : new Intl.Locale(locale).language === 'fa'
        ? faUiStrings
        : enUiStrings
  const ownStrings = React.useMemo(
    () => (strings ? { ...base, ...strings } : base),
    [base, strings],
  )

  return (
    <LocaleContext value={value}>
      <UiStringsContext value={ownStrings}>{children}</UiStringsContext>
    </LocaleContext>
  )
}

/**
 * The current locale and its formatters: numbers, money, dates and digits as the components around
 * you show them. English (`en-US`) without a `LocaleProvider`.
 *
 * @example
 * const { formatMoney, formatDate } = useLocale()
 * <p>{formatMoney(order.total)}</p> // '1.250,00 €' · '۱٬۲۵۰ تومان'
 * <p>{formatMoney(order.total, { currency: 'USD' })}</p> // '$1,250.00', whatever the app's currency
 * <p>{formatDate(order.createdAt)}</p> // '1. Dez. 2026' · '۱۰ آذر ۱۴۰۵'
 */
function useLocale(): LocaleContextValue {
  return React.use(LocaleContext)
}

export { LocaleProvider, useLocale }
export type { LocaleProviderProps }
