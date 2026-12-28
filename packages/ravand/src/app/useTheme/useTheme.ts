import {
  type ThemeProviderProps,
  useTheme as useNextTheme,
  type UseThemeProps,
} from 'next-themes'
import { flushSync } from 'react-dom'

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
 * Where a circular theme reveal expands from: explicit viewport coordinates, a DOM element
 * (its bounding-box center), or a click/pointer event (pointer coordinates when clicked, falling
 * back to the button's center on keyboard activation).
 */
export type ThemeTransitionOrigin =
  | { x: number; y: number }
  | {
      clientX?: number
      clientY?: number
      currentTarget?: EventTarget | null
      target?: EventTarget | null
    }
  | Element
  | null
  | undefined

const TRANSITION_ATTR = 'data-theme-transition'
const TRANSITION_DURATION_MS = 450
const TRANSITION_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

let activeTransitionId = 0

function isElement(value: unknown): value is Element {
  return typeof Element !== 'undefined' && value instanceof Element
}

function centerOf(element: Element): { x: number; y: number } | null {
  const rect = element.getBoundingClientRect()
  if (rect.width === 0 && rect.height === 0) return null
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  }
}

function resolveOrigin(origin: ThemeTransitionOrigin): {
  x: number
  y: number
} {
  if (origin && typeof origin === 'object') {
    if ('x' in origin && 'y' in origin) {
      return { x: origin.x, y: origin.y }
    }
    if (isElement(origin)) {
      const center = centerOf(origin)
      if (center) return center
    } else {
      const { clientX, clientY, currentTarget, target } = origin
      if (
        typeof clientX === 'number' &&
        typeof clientY === 'number' &&
        (clientX !== 0 || clientY !== 0)
      ) {
        return { x: clientX, y: clientY }
      }
      if (isElement(currentTarget)) {
        const center = centerOf(currentTarget)
        if (center) return center
      }
      if (isElement(target)) {
        const center = centerOf(target)
        if (center) return center
      }
    }
  }
  return {
    x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
    y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
  }
}

/**
 * Runs a theme change inside a circular View Transition reveal expanding from `origin` (a click
 * event, an element, `{ x, y }` coordinates, or the viewport center by default). Falls back to
 * running `update` directly when `prefers-reduced-motion: reduce` is set or the browser has no
 * View Transitions API.
 *
 * @example
 * const { resolvedTheme, setTheme } = useTheme()
 * <Button
 *   onClick={(event) =>
 *     transitionTheme(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'), event)
 *   }
 * >
 *   Toggle theme
 * </Button>
 */
export function transitionTheme(
  update: () => void,
  origin?: ThemeTransitionOrigin,
): void {
  if (
    typeof document === 'undefined' ||
    typeof document.startViewTransition !== 'function' ||
    (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  ) {
    update()
    return
  }

  const { x, y } = resolveOrigin(origin)
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const root = document.documentElement
  const id = ++activeTransitionId
  root.setAttribute(TRANSITION_ATTR, '')

  const transition = document.startViewTransition(async () => {
    flushSync(update)
    // Wait a macrotask so passive effects (such as next-themes' useEffect that toggles the
    // `dark` class on <html>) commit before the browser captures the new snapshot.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0)
    })
  })

  void transition.ready
    .then(() => {
      if (typeof root.animate !== 'function') return
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: TRANSITION_DURATION_MS,
          easing: TRANSITION_EASING,
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {
      /* Transition was skipped or interrupted by a newer theme change. */
    })

  void transition.finished
    .finally(() => {
      if (activeTransitionId === id) {
        root.removeAttribute(TRANSITION_ATTR)
      }
    })
    .catch(() => {
      /* Ignore aborted transitions. */
    })
}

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
