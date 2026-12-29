'use client'

import { useMatchRoute } from '@tanstack/react-router'

import type { MenuItem } from '../../router'

/**
 * The `to` of the one menu item for the current page: with `/leaves` and `/leaves/requests` both
 * in the menu, the deepest match wins.
 */
export function useActivePath(menu: MenuItem[]): string | undefined {
  const matchRoute = useMatchRoute()
  return menu
    .map((item) => item.to)
    .filter((to) => matchRoute({ to, fuzzy: true }))
    .sort((a, b) => b.length - a.length)[0]
}
