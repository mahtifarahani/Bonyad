'use client'

import * as React from 'react'

export type DirectionProviderProps = {
  /** The same value as `<html dir>`. Default `'ltr'`. */
  direction?: 'rtl' | 'ltr'
  children?: React.ReactNode
}

const DirectionContext = React.createContext<'rtl' | 'ltr'>('ltr')

/**
 * Tells components the reading direction, `rtl` or `ltr`. Wrap the app in it once, and write the
 * same value on `<html dir>`: menus, tabs, sliders and popups read it from the page.
 *
 * It does not change texts, digits, calendar or currency: those belong to `LocaleProvider`
 * (`@bonyad/ui/locale`). When switching languages, `localeDirection(locale)` from
 * `@bonyad/ui/lib/locale` gives the direction of a language.
 *
 * @example
 * ```tsx
 * // src/main.tsx, with <html lang="en" dir="ltr"> in index.html
 * import { DirectionProvider } from '@bonyad/ui/direction'
 *
 * createRoot(document.getElementById('root')!).render(
 *   <DirectionProvider direction="ltr">
 *     <App />
 *   </DirectionProvider>,
 * )
 *
 * // A Persian app: <html lang="fa" dir="rtl"> and
 * // <DirectionProvider direction="rtl">
 * //   <LocaleProvider locale="fa-IR">
 * //     <App />
 * //   </LocaleProvider>
 * // </DirectionProvider>
 * ```
 */
export function DirectionProvider({
  direction = 'ltr',
  children,
}: DirectionProviderProps) {
  return <DirectionContext value={direction}>{children}</DirectionContext>
}

/**
 * The reading direction of the nearest `DirectionProvider`, `'ltr'` without one.
 *
 * @example
 * ```tsx
 * const isRtl = useDirection() === 'rtl'
 * ```
 */
export function useDirection() {
  return React.use(DirectionContext)
}
