import type { MenuItem } from '../../router'

export interface ItemGroup<T> {
  /** Group heading, or `undefined` for ungrouped items. */
  label?: string
  items: T[]
}

export type MenuGroup = ItemGroup<MenuItem>

/**
 * Splits items into sections by `getGroup(item)`, preserving the order in which each group first
 * appears. Repeated group names merge into that group; ungrouped runs stay in their sorted order.
 * A list without any group becomes one ungrouped section.
 */
export function groupByLabel<T>(
  items: readonly T[],
  getGroup: (item: T) => string | undefined,
): ItemGroup<T>[] {
  const groups: ItemGroup<T>[] = []
  const byLabel = new Map<string, ItemGroup<T>>()
  for (const item of items) {
    const label = getGroup(item)?.trim() || undefined
    if (label) {
      let group = byLabel.get(label)
      if (!group) {
        group = { label, items: [] }
        byLabel.set(label, group)
        groups.push(group)
      }
      group.items.push(item)
    } else {
      const last = groups.at(-1)
      if (last && last.label === undefined) last.items.push(item)
      else groups.push({ items: [item] })
    }
  }
  return groups
}

/**
 * Splits `useMenu()` into sections by `item.group`, preserving the order in which each group first
 * appears. Repeated group names merge into that group; ungrouped runs stay where their `order`
 * puts them. A menu without any `group` becomes one ungrouped section.
 */
export function groupMenu(items: readonly MenuItem[]): MenuGroup[] {
  return groupByLabel(items, (item) => item.group)
}
