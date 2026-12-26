'use client'

import type { ListData, ListItem } from '@ui-sdk/react/autocomplete'
import { type ComponentType, Fragment, type ReactNode } from 'react'

import { useLocale } from '@/components/bonyad/locale'
import { useUiStrings } from '@/lib/ui-strings'

type ListDataParts = {
  Item: (item: ListItem) => ReactNode
  Group: ComponentType<{ children?: ReactNode }>
  GroupLabel: ComponentType<{ children?: ReactNode }>
  Separator: ComponentType
}

/** UI SDK's list data (texts, items, groups, separators) in the parts of one Bonyad component. */
export function renderListData(
  items: ListData<string>,
  { Item, Group, GroupLabel, Separator }: ListDataParts,
): ReactNode {
  return items.map((entry, index) => {
    if (typeof entry === 'string')
      return (
        <Fragment key={entry}>{Item({ value: entry, label: entry })}</Fragment>
      )
    if (!('type' in entry))
      return <Fragment key={entry.value}>{Item(entry)}</Fragment>
    if (entry.type === 'separator') return <Separator key={`line-${index}`} />
    return (
      <Group key={`group-${entry.label ?? index}`}>
        {entry.label && <GroupLabel>{entry.label}</GroupLabel>}
        {renderListData(entry.items, { Item, Group, GroupLabel, Separator })}
      </Group>
    )
  })
}

type ListChange =
  | { type: 'results'; count: number; loading: boolean }
  | { type: 'removed'; label: string }

/** What screen readers hear about a list, in the page's language. UI SDK's own words are English. */
export function useListAnnouncement() {
  const strings = useUiStrings()
  const { formatNumber } = useLocale()
  return (change: ListChange) => {
    if (change.type === 'removed') return `${strings.Removed}: ${change.label}`
    if (change.loading) return strings.Loading
    if (!change.count) return strings['No results']
    return `${strings.Results}: ${formatNumber(change.count)}`
  }
}
