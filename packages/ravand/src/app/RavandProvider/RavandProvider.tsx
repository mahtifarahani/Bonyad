import { type ReactNode, useMemo } from 'react'

import { DirectionProvider } from '@bonyad/ui/direction'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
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
  enRavandStrings,
  faRavandStrings,
  type RavandStrings,
  RavandStringsContext,
} from '../strings'
import type { ThemeConfig } from '../useTheme/useTheme'

export interface RavandProviderProps {
  /** The app's errors adapter. Defaults to the error's own message and no field errors. */
  errors?: ErrorsAdapter
  /**
   * The panel's reading direction and language (default `'rtl'`: Persian, Persian digits,
   * Jalali dates). `'ltr'` gives Base UI left-to-right behaviour, English strings in Ravand and
   * the ui components (Latin digits, Gregorian dates), and toasts on the bottom right (on a phone
   * they are at the top in both, clear of a drawer's buttons and the bottom navigation).
   */
  dir?: 'rtl' | 'ltr'
  /** Overrides some of Ravand's strings (or its number and date formatting) for this panel. */
  strings?: Partial<RavandStrings>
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
 * Mounts what every Ravand panel needs once: the reading direction for Base UI (right to left by
 * default, `dir="ltr"` for an English panel), Ravand's strings for that language, light / dark
 * mode (`next-themes`), the tooltip provider, the modal provider (`showModal`), sonner's
 * `Toaster`, the errors adapter, and keyboard shortcuts: TanStack Hotkeys' `HotkeysProvider`
 * (use `useHotkey` anywhere) and the shortcuts dialog, which `?` opens.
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
 * // An English, left-to-right panel (also set <html dir="ltr" lang="en">)
 * <RavandProvider dir="ltr" errors={errors}>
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
  dir = 'rtl',
  strings,
  theme,
  hotkeys,
  children,
}: RavandProviderProps) {
  const value = useMemo(
    () => ({
      ...(dir === 'ltr' ? enRavandStrings : faRavandStrings),
      ...strings,
    }),
    [dir, strings],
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
