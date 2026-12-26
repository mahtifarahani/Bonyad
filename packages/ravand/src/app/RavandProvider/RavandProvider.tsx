import { type ReactNode, useMemo } from 'react'

import { DirectionProvider } from '@bonyad/ui/direction'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { localeDirection } from '@bonyad/ui/lib/locale'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'
import {
  HotkeysProvider,
  type HotkeysProviderProps,
} from '@tanstack/react-hotkeys'
import { ThemeProvider } from 'next-themes'

import { ModalProvider } from '../../dialog/modal/modal'
import { type ErrorsAdapter, ErrorsContext } from '../errors'
import { KeyboardShortcuts } from '../KeyboardShortcuts/KeyboardShortcuts'
import {
  createRavandStrings,
  type RavandStrings,
  RavandStringsContext,
} from '../strings'
import type { ThemeConfig } from '../useTheme/useTheme'

export interface RavandProviderProps {
  /** The app's errors adapter. Defaults to the error's own message and no field errors. */
  errors?: ErrorsAdapter
  /**
   * The panel's language, as a BCP 47 locale (default `'en-US'`): the texts of Ravand and the ui
   * components, digits and calendar. `'fa-IR'` is Persian with Persian digits and Jalali dates;
   * `'fa-IR-u-ca-gregory-nu-latn'` asks for other ones. Set the same `<html lang>`.
   */
  locale?: string
  /**
   * The reading direction, apart from the language: any `locale` works in either. Defaults to the
   * one the language is written in. It sets Base UI's behaviour and the toasts' side (bottom left
   * in RTL, bottom right in LTR; at the top on a phone, clear of a drawer's buttons and the bottom
   * navigation). Set the same `<html dir>`.
   */
  dir?: 'rtl' | 'ltr'
  /**
   * The ISO 4217 currency of money cells, inputs and `formatMoney`: e.g. `'USD'`, `'EUR'`.
   * Required for currency formatting in non-Persian locales (`en-US`, …): without it, `MoneyCell`
   * and `formatMoney` format bare numbers. In Persian (`fa-IR`) the default is toman.
   */
  currency?: string
  /**
   * Ravand's texts (or its number and date formatting) in the panel's language. Persian and English
   * come with Ravand: pass these for another language, or to change a few. A missing one is English.
   */
  strings?: Partial<RavandStrings>
  /** The ui components' own texts (`Close`, `Pick a date`, …) in the panel's language, likewise. */
  uiStrings?: Partial<UiStrings>
  /**
   * Light / dark mode with `next-themes` (`class` on `<html>`, following the system by default),
   * shared with sonner's toasts. Pass options to change it, or `false` when the app mounts its
   * own `ThemeProvider`.
   */
  theme?: ThemeConfig | false
  /**
   * Props for TanStack Hotkeys' root `HotkeysProvider`, which Ravand mounts: `defaultOptions`,
   * `appHotkeys` / `customHotkeys` for shortcuts the user can rebind, and
   * `suspendCharacterKeys` / `onSuspendCharacterKeysChange` to save the shortcuts dialog's
   * «single-key shortcuts» switch.
   */
  hotkeys?: Omit<HotkeysProviderProps, 'children'>
  children: ReactNode
}

const THEME_DEFAULTS: ThemeConfig = {
  attribute: 'class',
  defaultTheme: 'system',
  enableSystem: true,
  disableTransitionOnChange: true,
  // next-themes renders an inline script for server-rendered pages. React never runs it in a
  // client-rendered panel and logs an error; as a data block it stays quiet.
  scriptProps: { type: 'application/json' },
}

/**
 * Mounts what every Ravand panel needs once: the language (`locale`: texts, digits, calendar), the
 * reading direction (`dir`, by default the one the language is written in), light / dark mode
 * (`next-themes`), the tooltip provider, the modal provider (`showModal`), sonner's `Toaster`, the
 * errors adapter, and keyboard shortcuts: TanStack Hotkeys' `HotkeysProvider` (use `useHotkey`
 * anywhere) and the shortcuts dialog, which `?` opens.
 *
 * Render it inside the router (in the root route's component), so modals opened with
 * `showModal` can use `Link`, `useNavigate` and route hooks.
 *
 * @example
 * // routes/__root.tsx
 * export const Route = createRootRouteWithContext<RavandRouterContext>()({
 *   component: () => (
 *     <RavandProvider errors={errors}>
 *       <Outlet />
 *     </RavandProvider>
 *   ),
 * })
 *
 * @example
 * // A Persian, right-to-left panel (also set <html lang="fa" dir="rtl">)
 * <RavandProvider locale="fa-IR" errors={errors}>
 *   <Outlet />
 * </RavandProvider>
 *
 * @example
 * // Any other language: your texts, the rest from the locale
 * <RavandProvider
 *   locale="de-DE"
 *   currency="EUR"
 *   strings={{ save: 'Speichern', cancel: 'Abbrechen' }}
 *   uiStrings={{ Close: 'Schließen' }}
 *   errors={errors}
 * >
 *   <Outlet />
 * </RavandProvider>
 *
 * @example
 * // Keep the user's «single-key shortcuts» choice between visits
 * <RavandProvider
 *   hotkeys={{
 *     suspendCharacterKeys: localStorage.getItem('single-key-off') === '1',
 *     onSuspendCharacterKeysChange: (off) =>
 *       localStorage.setItem('single-key-off', off ? '1' : '0'),
 *   }}
 * >
 *   <Outlet />
 * </RavandProvider>
 *
 * @example
 * // Dark by default; or theme={false} when the app has its own next-themes ThemeProvider
 * <RavandProvider theme={{ defaultTheme: 'dark' }}>
 *   <Outlet />
 * </RavandProvider>
 */
export function RavandProvider({
  errors,
  locale = 'en-US',
  dir = localeDirection(locale),
  currency,
  strings,
  uiStrings,
  theme,
  hotkeys,
  children,
}: RavandProviderProps) {
  const value = useMemo(
    () => ({
      ...createRavandStrings(locale, { currency }),
      ...strings,
    }),
    [locale, currency, strings],
  )
  const adapter = useMemo<ErrorsAdapter>(
    () =>
      errors ?? {
        toMessage: (error) =>
          error instanceof Error && error.message
            ? error.message
            : value.unknownError,
        toFieldErrors: () => null,
      },
    [errors, value],
  )

  const isMobile = useIsMobile()
  const panel = (
    <HotkeysProvider {...hotkeys}>
      <DirectionProvider direction={dir}>
        <LocaleProvider locale={locale} currency={currency} strings={uiStrings}>
          <RavandStringsContext value={value}>
            <TooltipProvider delay={250}>
              <ErrorsContext value={adapter}>
                <ModalProvider>
                  {children}
                  <KeyboardShortcuts />
                  <Toaster
                    dir={dir}
                    position={
                      isMobile
                        ? 'top-center'
                        : dir === 'rtl'
                          ? 'bottom-left'
                          : 'bottom-right'
                    }
                  />
                </ModalProvider>
              </ErrorsContext>
            </TooltipProvider>
          </RavandStringsContext>
        </LocaleProvider>
      </DirectionProvider>
    </HotkeysProvider>
  )

  if (theme === false) return panel
  return (
    <ThemeProvider {...THEME_DEFAULTS} {...theme}>
      {panel}
    </ThemeProvider>
  )
}
