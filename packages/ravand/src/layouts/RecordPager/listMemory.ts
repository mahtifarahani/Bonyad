'use client'

import { useEffect } from 'react'

const PREFIX = 'ravand:last-list:'
const storageKey = (name: string) => PREFIX + name

/**
 * Saves a list page's current search parameters for this browser tab so detail pages opened from
 * it can move through the same filtered, sorted and paginated rows with `useRecordPager`.
 *
 * @example
 * saveRememberedList('orders', { page: 2, status: 'paid' })
 */
export function saveRememberedList(
  name: string,
  search: Record<string, unknown>,
) {
  try {
    sessionStorage.setItem(storageKey(name), JSON.stringify(search))
  } catch {
    // Restricted storage (e.g. sandboxed iframe): record pager falls back cleanly.
  }
}

/**
 * Remembers the list page's current search in `sessionStorage` whenever it changes. Call once on
 * the list page with the same `name` passed to `useRecordPager` on the detail page.
 *
 * @example
 * const search = route.useSearch()
 * useRememberList('orders', search)
 */
export function useRememberList(name: string, search: Record<string, unknown>) {
  const serialized = JSON.stringify(search)
  useEffect(() => {
    saveRememberedList(name, JSON.parse(serialized) as Record<string, unknown>)
  }, [name, serialized])
}

/**
 * Reads the last saved search parameters for a named list in this browser tab.
 *
 * @example
 * const search = readRememberedList<OrdersSearch>('orders')
 */
export function readRememberedList<
  TSearch extends Record<string, unknown> = Record<string, unknown>,
>(name: string): TSearch | undefined {
  try {
    const raw = sessionStorage.getItem(storageKey(name))
    return raw ? (JSON.parse(raw) as TSearch) : undefined
  } catch {
    return undefined
  }
}

/**
 * Clears every remembered list search from `sessionStorage`. Call on sign-out so a previous
 * user's search filters never carry over.
 *
 * @example
 * clearRememberedLists()
 */
export function clearRememberedLists() {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (key.startsWith(PREFIX)) sessionStorage.removeItem(key)
    }
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
