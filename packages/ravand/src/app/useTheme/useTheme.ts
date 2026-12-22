import {
  type ThemeProviderProps,
  useTheme as useNextTheme,
  type UseThemeProps,
} from 'next-themes'

/**
 * `RavandProvider`'s `theme` option: `next-themes`' `ThemeProvider` props. Ravand's defaults are
 * `attribute: 'class'` (Tailwind's `dark:`), `defaultTheme: 'system'`, `enableSystem`,
 * `disableTransitionOnChange`, and an inert `next-themes` script, which only a server-rendered
 * page needs: there, pass `scriptProps: {}` to run it before the first paint.
 *
 * @example
 * <RavandProvider theme={{ defaultTheme: 'dark', storageKey: 'panel-theme' }}>…</RavandProvider>
 */
export type ThemeConfig = Omit<ThemeProviderProps, 'children'>

/**
 * What `useTheme()` returns (`next-themes`' own result).
 *
 * @example
 * const { resolvedTheme, setTheme }: RavandTheme = useTheme()
 */
export type RavandTheme = UseThemeProps

/**
 * The panel's colour theme, from the `ThemeProvider` that `RavandProvider` mounts (`next-themes`):
 * `theme` (`'light'`, `'dark'` or `'system'`), `resolvedTheme` (what `system` resolved to) and
 * `setTheme`. sonner's toasts follow the same theme.
 *
 * @example
 * const { resolvedTheme, setTheme } = useTheme()
 * <Switch
 *   checked={resolvedTheme === 'dark'}
 *   onCheckedChange={(dark) => setTheme(dark ? 'dark' : 'light')}
 * />
 */
export function useTheme(): RavandTheme {
  return useNextTheme()
}
