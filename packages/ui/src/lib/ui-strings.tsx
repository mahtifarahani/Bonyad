/**
 * The few strings inside the components (screen-reader labels, the command palette and
 * mobile-sidebar titles, the Persian additions' default texts), in Persian or English.
 *
 * `DirectionProvider` from `@bonyad/ui/direction` picks them: Persian for `direction="rtl"`,
 * English for `direction="ltr"`. `UiStringsProvider` overrides both. Without any provider the
 * components speak Persian. The keys are the English text: shadcn's own (`i18n/components.fa.json`),
 * then the texts Bonyad's patches and additions bring.
 */
import * as React from 'react'

/** The English text the components render, by key. */
export type UiStrings = {
  Close: string
  'Command Palette': string
  'Displays the mobile sidebar.': string
  'Go to next page': string
  'Go to previous page': string
  Loading: string
  More: string
  'More pages': string
  Next: string
  'Next slide': string
  Previous: string
  'Previous slide': string
  'Search for a command to run...': string
  Sidebar: string
  'Toggle Sidebar': string
  // Bonyad's patches and additions
  'Choose file': string
  Clear: string
  Decrease: string
  'Drop a file here': string
  Increase: string
  'Or choose one with the button below': string
  'Pick a date': string
  'Pick a date range': string
  Remove: string
  'Show options': string
  'Show password': string
  Toman: string
}

/**
 * The Persian strings (the default, and what `direction="rtl"` uses).
 *
 * @example
 * faUiStrings.Close // 'بستن'
 */
export const faUiStrings: UiStrings = {
  Close: 'بستن',
  'Command Palette': 'پالت دستورها',
  'Displays the mobile sidebar.': 'منوی کناری در نمای موبایل.',
  'Go to next page': 'رفتن به صفحهٔ بعد',
  'Go to previous page': 'رفتن به صفحهٔ قبل',
  Loading: 'در حال بارگذاری',
  More: 'بیشتر',
  'More pages': 'صفحه‌های بیشتر',
  Next: 'بعدی',
  'Next slide': 'اسلاید بعدی',
  Previous: 'قبلی',
  'Previous slide': 'اسلاید قبلی',
  'Search for a command to run...': 'دستوری برای اجرا جستجو کنید...',
  Sidebar: 'منوی کناری',
  'Toggle Sidebar': 'باز و بسته کردن منوی کناری',
  'Choose file': 'انتخاب فایل',
  Clear: 'پاک کردن',
  Decrease: 'کاهش',
  'Drop a file here': 'فایل را اینجا رها کنید',
  Increase: 'افزایش',
  'Or choose one with the button below': 'یا با دکمهٔ زیر انتخاب کنید',
  'Pick a date': 'انتخاب تاریخ',
  'Pick a date range': 'انتخاب بازهٔ تاریخ',
  Remove: 'حذف',
  'Show options': 'نمایش گزینه‌ها',
  'Show password': 'نمایش رمز عبور',
  Toman: 'تومان',
}

/**
 * The English strings (what `direction="ltr"` uses): shadcn's own text.
 *
 * @example
 * enUiStrings.Close // 'Close'
 */
export const enUiStrings: UiStrings = Object.fromEntries(
  Object.keys(faUiStrings).map((key) => [key, key]),
) as UiStrings

/**
 * What the components read, with `React.use(UiStringsContext)`. Set by `DirectionProvider` and
 * `UiStringsProvider`; Persian when neither is present.
 *
 * @example
 * const strings = React.use(UiStringsContext)
 * <span className="sr-only">{strings.Close}</span>
 */
export const UiStringsContext = React.createContext<UiStrings>(faUiStrings)

// Set only by DirectionProvider: what the digits and the calendar follow, whatever the strings say.
const UiLocaleContext = React.createContext<'fa' | 'en' | null>(null)

// Set only by UiStringsProvider, so a DirectionProvider inside it keeps the override.
const ExplicitUiStringsContext = React.createContext<UiStrings | null>(null)

/**
 * Overrides the components' strings for its children, whatever the direction.
 *
 * @example
 * <UiStringsProvider value={{ ...enUiStrings, Close: 'Dismiss' }}>
 *   <App />
 * </UiStringsProvider>
 */
export function UiStringsProvider({
  value,
  children,
}: React.ComponentProps<typeof UiStringsContext>) {
  return (
    <ExplicitUiStringsContext value={value}>
      <UiStringsContext value={value}>{children}</UiStringsContext>
    </ExplicitUiStringsContext>
  )
}

/**
 * Provides the strings for a direction (used by `DirectionProvider`): English for `ltr`, Persian
 * for `rtl`, unless a `UiStringsProvider` above sets them.
 *
 * @example
 * <DirectionUiStrings direction="ltr">
 *   <Dialog />
 * </DirectionUiStrings>
 */
export function DirectionUiStrings({
  direction,
  children,
}: {
  direction: 'ltr' | 'rtl'
  children?: React.ReactNode
}) {
  const explicit = React.use(ExplicitUiStringsContext)
  return (
    <UiLocaleContext value={direction === 'ltr' ? 'en' : 'fa'}>
      <UiStringsContext
        value={explicit ?? (direction === 'ltr' ? enUiStrings : faUiStrings)}
      >
        {children}
      </UiStringsContext>
    </UiLocaleContext>
  )
}

/**
 * The strings the components use here.
 *
 * @example
 * const strings = useUiStrings()
 * strings.Close // 'بستن' in RTL, 'Close' in LTR
 */
export function useUiStrings(): UiStrings {
  return React.use(UiStringsContext)
}

/**
 * The digits and calendar the components use here: `'en'` (Latin digits, Gregorian dates) inside
 * `DirectionProvider direction="ltr"`, `'fa'` (Persian digits, Jalali dates) otherwise. Without a
 * `DirectionProvider` it follows the language of `UiStringsProvider`, Persian by default.
 *
 * @example
 * const locale = useUiLocale()
 * locale === 'fa' ? formatNumber(1250) : '1,250' // '۱٬۲۵۰' in RTL, '1,250' in LTR
 */
export function useUiLocale(): 'fa' | 'en' {
  const locale = React.use(UiLocaleContext)
  const strings = React.use(UiStringsContext)
  return locale ?? (strings.Close === enUiStrings.Close ? 'en' : 'fa')
}
