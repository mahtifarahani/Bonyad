'use client'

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
const TRANSITION_MIN_DURATION_MS = 480
const TRANSITION_MAX_DURATION_MS = 640
const TRANSITION_BASE_DURATION_MS = 380
const TRANSITION_RADIUS_MS_PER_PX = 0.12
const TRANSITION_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)'
const STYLE_CLEANUP_TIMEOUT_MS = 50

let activeTransitionId = 0

function transitionDuration(radius: number): number {
  return Math.round(
    Math.min(
      TRANSITION_MAX_DURATION_MS,
      Math.max(
        TRANSITION_MIN_DURATION_MS,
        TRANSITION_BASE_DURATION_MS + radius * TRANSITION_RADIUS_MS_PER_PX,
      ),
    ),
  )
}

function isDisableTransitionStyle(node: Node): boolean {
  return (
    node.nodeName === 'STYLE' &&
    typeof node.textContent === 'string' &&
    node.textContent.startsWith('*,*::before,*::after{') &&
    node.textContent.includes('transition:none!important')
  )
}

function hasDisableTransitionStyle(head: HTMLHeadElement): boolean {
  for (const child of head.children) {
    if (isDisableTransitionStyle(child)) return true
  }
  return false
}

async function commitThemeUpdate(update: () => void): Promise<void> {
  const head = document.head
  if (!head || typeof MutationObserver === 'undefined') {
    flushSync(update)
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0)
    })
    return
  }

  let onAllRemoved: (() => void) | null = null
  const observer = new MutationObserver(() => {
    if (onAllRemoved && !hasDisableTransitionStyle(head)) {
      onAllRemoved()
    }
  })
  observer.observe(head, { childList: true })

  try {
    flushSync(update)
    // Allow any passive effect scheduled outside flushSync to commit before checking
    // for next-themes' temporary `* { transition: none }` stylesheet.
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0)
    })

    // next-themes (disableTransitionOnChange) injects a temporary `* { transition: none }`
    // stylesheet and removes it on a 1ms timer. Wait until all such stylesheets are removed
    // before the View Transition starts so removing a universal `*` rule doesn't trigger a
    // full-DOM style recalc on frame 0/1 of the expanding bubble.
    if (hasDisableTransitionStyle(head)) {
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, STYLE_CLEANUP_TIMEOUT_MS)
        onAllRemoved = () => {
          clearTimeout(timer)
          resolve()
        }
      })
    }
  } finally {
    observer.disconnect()
  }
}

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
  const duration = transitionDuration(radius)

  const root = document.documentElement
  const id = ++activeTransitionId
  root.setAttribute(TRANSITION_ATTR, '')

  const transition = document.startViewTransition(() =>
    commitThemeUpdate(update),
  )

  let animation: Animation | undefined

  void transition.ready
    .then(() => {
      if (activeTransitionId !== id || typeof root.animate !== 'function') {
        return
      }
      animation = root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration,
          easing: TRANSITION_EASING,
          fill: 'both',
          pseudoElement: '::view-transition-new(root)',
        },
      )
    })
    .catch(() => {
      /* Transition was skipped or interrupted by a newer theme change. */
    })

  void transition.finished
    .finally(() => {
      animation?.cancel()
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
