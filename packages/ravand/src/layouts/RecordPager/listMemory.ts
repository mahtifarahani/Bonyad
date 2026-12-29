'use client'

import { useEffect } from 'react'

import { useRouter } from '@tanstack/react-router'

const PREFIX = 'ravand:last-list:'
const storageKey = (name: string) => PREFIX + name

/** Which remembered list a path shows, so a link to the path can open the list as it was. */
const PATH_PREFIX = 'ravand:list-at:'
const pathKey = (pathname: string) =>
  PATH_PREFIX + (pathname.replace(/\/+$/, '') || '/')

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
 * the list page. The breadcrumb and back link of the pages under it then open the list with the same
 * filters, sorting and page, and `useRecordPager` with the same `name` moves through its rows. Leave
 * out what should not come back, such as an open drawer: `{ ...search, open: undefined }`.
 *
 * @example
 * const search = route.useSearch()
 * useRememberList('orders', search)
 */
export function useRememberList(name: string, search: Record<string, unknown>) {
  const serialized = JSON.stringify(search)
  const router = useRouter({ warn: false }) as
    | ReturnType<typeof useRouter>
    | undefined
  useEffect(() => {
    saveRememberedList(name, JSON.parse(serialized) as Record<string, unknown>)
    if (!router) return
    try {
      sessionStorage.setItem(pathKey(router.state.location.pathname), name)
    } catch {
      // Restricted storage: links open the list without its filters.
    }
  }, [name, serialized, router])
}

/** The search of the remembered list shown at `pathname`, if there is one. */
export function readRememberedListAt(
  pathname: string,
): Record<string, unknown> | undefined {
  try {
    const name = sessionStorage.getItem(pathKey(pathname))
    return name === null ? undefined : readRememberedList(name)
  } catch {
    return undefined
  }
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
      if (key.startsWith(PREFIX) || key.startsWith(PATH_PREFIX))
        sessionStorage.removeItem(key)
    }
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
