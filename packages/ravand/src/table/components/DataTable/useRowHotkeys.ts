'use client'

import type { RefObject } from 'react'

import { useHotkey } from '@tanstack/react-hotkeys'

import { outsideOverlay, ravandHotkeys, useRavandStrings } from '../../../app'

const ROW = 'tr[data-row-index]'
const TABLE = '[data-slot="data-table"][data-layout="table"]'

const focusedRow = () =>
  document.activeElement?.closest<HTMLTableRowElement>(ROW) ?? null

/**
 * The list's row shortcuts, for `DataTable`'s table layout:
 * - `J` / `K`: focus the next / previous row (the first or last one when none has focus);
 * - `X`: select the focused row (with `selectColumn()`);
 * - `Enter`: open the focused row (follow its first link).
 *
 * `J` / `K` work from anywhere on the page, on the table that has focus or else the first one.
 */
export function useRowHotkeys(
  container: RefObject<HTMLElement | null>,
  { enabled, toggle }: { enabled: boolean; toggle: (index: number) => void },
) {
  const t = useRavandStrings()
  const owns = () => {
    const self = container.current
    if (!self) return false
    const owner =
      document.activeElement?.closest(TABLE) ?? document.querySelector(TABLE)
    return owner === self
  }
  const move = (step: 1 | -1) => {
    if (!owns()) return
    const rows = [
      ...(container.current?.querySelectorAll<HTMLTableRowElement>(ROW) ?? []),
    ]
    if (rows.length === 0) return
    const current = rows.indexOf(focusedRow() as HTMLTableRowElement)
    const next =
      current === -1
        ? step === 1
          ? 0
          : rows.length - 1
        : Math.min(Math.max(current + step, 0), rows.length - 1)
    rows[next]?.focus()
    rows[next]?.scrollIntoView?.({ block: 'nearest' })
  }
  const rowOptions = (name: string) => ({
    enabled: () => enabled && outsideOverlay(),
    // Every table registers them; only the one that `owns()` the keys acts.
    conflictBehavior: 'allow' as const,
    meta: { name, group: t.shortcutsList },
  })
  useHotkey(ravandHotkeys.nextRow, () => move(1), rowOptions(t.nextRow))
  useHotkey(
    ravandHotkeys.previousRow,
    () => move(-1),
    rowOptions(t.previousRow),
  )
  useHotkey(
    ravandHotkeys.toggleRow,
    () => {
      const row = focusedRow()
      if (row) toggle(Number(row.dataset.rowIndex))
    },
    { ...rowOptions(t.toggleRow), target: container },
  )
  useHotkey(
    ravandHotkeys.openRow,
    () => focusedRow()?.querySelector<HTMLAnchorElement>('a[href]')?.click(),
    {
      ...rowOptions(t.openRow),
      // Only on the row itself: a focused link or button keeps its own Enter.
      enabled: () => enabled && document.activeElement?.matches(ROW) === true,
      target: container,
    },
  )
}
