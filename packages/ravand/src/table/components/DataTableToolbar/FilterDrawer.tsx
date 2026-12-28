'use client'

import { type ReactNode, useId } from 'react'

import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Checkbox } from '@bonyad/ui/checkbox'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@bonyad/ui/drawer'
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@bonyad/ui/field'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'
import { IconFilter } from '@tabler/icons-react'

import { useRavandStrings } from '../../../app'
import type { FilterDef } from '../../search/tableSearch/tableSearch'
import type { TableSearchController } from '../../search/useTableSearch/useTableSearch'
import type { FilterBinding } from './DataTableToolbar'
import { FilterControl, filterOptions, optionValue } from './FilterControl'

/** Up to this many options, a select filter shows as toggle buttons in the drawer. */
const MAX_TOGGLE_OPTIONS = 6

export interface FilterDrawerProps {
  search: TableSearchController
  /** The filters inside the drawer (the search box stays in the bar). */
  filters: FilterDef[]
  /** How many of them have a value (shown on the trigger). */
  activeCount: number
  bind: FilterBinding
  /** Custom controls, from `DataTableToolbar`'s `children`. */
  children?: (bind: FilterBinding, filters: ReactNode) => ReactNode
  /** Rows matching the filters, for «نمایش ۱۲ نتیجه»; `undefined` when unknown (cursor lists). */
  totalCount?: number
}

/**
 * The mobile filter bar: a filter button (named «فیلترها», "Filters") with the active count that opens a
 * bottom drawer holding every filter, full width. Changes apply live, like on desktop; the footer
 * clears them or closes the drawer.
 */
export function FilterDrawer({
  search,
  filters,
  activeCount,
  bind,
  children,
  totalCount,
}: FilterDrawerProps) {
  const t = useRavandStrings()
  const generated = filters.map((filter) => (
    <DrawerFilter key={filter.key} filter={filter} {...bind(filter.key)} />
  ))
  return (
    <Drawer swipeDirection="down" showSwipeHandle>
      <DrawerTrigger
        render={
          <Button
            variant="outline"
            size={activeCount > 0 ? 'default' : 'icon'}
            aria-label={
              activeCount > 0 ? t.filtersWithCount(activeCount) : t.filters
            }
          />
        }
      >
        {/* The icon alone, so the search box beside it keeps its room; the label names it. */}
        <IconFilter />
        {activeCount > 0 && (
          <Badge className="min-w-5 rounded-full px-1.5 tabular-nums">
            {t.formatNumber(activeCount)}
          </Badge>
        )}
      </DrawerTrigger>
      <DrawerContent className="max-h-[85svh]">
        <DrawerHeader className="border-b pb-4">
          <DrawerTitle>{t.filters}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <FieldGroup className="gap-5">
            {children ? children(bind, generated) : generated}
          </FieldGroup>
        </div>
        <DrawerFooter className="flex-row gap-2 border-t pt-4">
          <Button
            variant="outline"
            className="flex-1"
            disabled={!search.hasFilters}
            onClick={search.clearFilters}
          >
            {t.clearFilters}
          </Button>
          <DrawerClose render={<Button className="flex-1" />}>
            {t.showResults(totalCount)}
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

interface DrawerFilterProps {
  filter: FilterDef
  value: unknown
  onValueChange: (value: unknown) => void
}

/** One filter in the drawer: toggles for short option lists, checkboxes side by side for multi-select. */
function DrawerFilter({ filter, value, onValueChange }: DrawerFilterProps) {
  const t = useRavandStrings()
  const id = useId()

  if (filter.kind === 'select' || filter.kind === 'boolean') {
    const options = filterOptions(filter, t)
    const entries = Object.entries(options)
    if (entries.length > 0 && entries.length <= MAX_TOGGLE_OPTIONS) {
      const current =
        value === undefined || value === null ? [] : [String(value)]
      return (
        <FieldSet>
          <FieldLegend variant="label">{filter.label}</FieldLegend>
          <ToggleGroup
            variant="outline"
            spacing={2}
            className="w-full flex-wrap"
            aria-label={filter.label}
            value={current}
            // Single choice: tapping the pressed option again clears the filter.
            onValueChange={(next) =>
              onValueChange(optionValue(filter, next[0] ?? null))
            }
          >
            {entries.map(([key, label]) => (
              <ToggleGroupItem key={key} value={key}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </FieldSet>
      )
    }
  }

  if (filter.kind === 'multiSelect') {
    const selected = new Set(Array.isArray(value) ? value.map(String) : [])
    const toggle = (key: string, checked: boolean) => {
      const next = new Set(selected)
      if (checked) next.add(key)
      else next.delete(key)
      onValueChange([...next])
    }
    return (
      <FieldSet>
        <FieldLegend variant="label">{filter.label}</FieldLegend>
        <div className="flex flex-wrap gap-2">
          {Object.entries(filter.options ?? {}).map(([key, label]) => (
            <FieldLabel
              key={key}
              htmlFor={`${id}-${key}`}
              className="h-10 w-auto cursor-pointer rounded-md border bg-card px-3 has-data-checked:border-primary/40 has-data-checked:bg-primary/5 dark:has-data-checked:bg-primary/10"
            >
              <Checkbox
                id={`${id}-${key}`}
                checked={selected.has(key)}
                onCheckedChange={(checked) => toggle(key, checked === true)}
              />
              {label}
            </FieldLabel>
          ))}
        </div>
      </FieldSet>
    )
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>{filter.label}</FieldLabel>
      <FilterControl
        id={id}
        filter={filter}
        value={value}
        onValueChange={onValueChange}
        fullWidth
      />
    </Field>
  )
}
