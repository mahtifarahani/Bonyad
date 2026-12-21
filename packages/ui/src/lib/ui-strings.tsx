/**
 * The few strings inside the raw shadcn components (screen-reader labels, the command palette and
 * mobile-sidebar titles), in Persian or English.
 *
 * `DirectionProvider` from `@bonyad/ui/direction` picks them: Persian for `direction="rtl"`,
 * English for `direction="ltr"`. `UiStringsProvider` overrides both. Without any provider the
 * components speak Persian. The keys are shadcn's English text (`i18n/components.fa.json`).
 */
import * as React from 'react'

/** The English text shadcn's components render, by key. */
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
    <UiStringsContext
      value={explicit ?? (direction === 'ltr' ? enUiStrings : faUiStrings)}
    >
      {children}
    </UiStringsContext>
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
