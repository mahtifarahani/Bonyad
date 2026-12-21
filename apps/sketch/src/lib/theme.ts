import { useSyncExternalStore } from 'react'

import { writePref } from './prefs'

export type Theme = 'light' | 'dark'
const THEME_KEY = 'sketch.theme' // src/index.html repeats this literal

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

function getTheme(): Theme {
  return typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark')
    ? 'dark'
    : 'light'
}

function apply(next: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', next === 'dark')
  writePref(THEME_KEY, next)
  for (const fn of listeners) fn()
}

export function setTheme(next: Theme, o?: { instant?: boolean }): void {
  if (next === getTheme()) return
  const root = document.documentElement
  if (!o?.instant && typeof document.startViewTransition === 'function') {
    document.startViewTransition(() => apply(next))
    return
  }
  root.setAttribute('data-theme-switching', '')
  apply(next)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.removeAttribute('data-theme-switching')),
  )
}

export function useTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    getTheme,
    () => 'light' as Theme,
  )
  return { theme, setTheme }
}
