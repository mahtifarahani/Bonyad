'use client'

import { Button } from '@bonyad/ui/button'
import { Truncate } from '@bonyad/ui/truncate'
import { IconX } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useRavandStrings } from '../../../app'
import { activeFilterChips } from '../../search/filterValues/filterValues'
import type { TableSearchController } from '../../search/useTableSearch/useTableSearch'

// 32px on a phone, pressed over 40px: the extra 4px on each side fills the 8px between two rows.
const phoneChipClass =
  'max-md:relative max-md:h-8 max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.25'

export interface FilterChipsProps {
  search: TableSearchController
}

/**
 * The active filters as removable chips (one per picked option of a multi-select), then
 * «پاک کردن فیلترها» ("Clear filters"). Renders nothing while no filter is set.
 */
export function FilterChips({ search }: FilterChipsProps) {
  const t = useRavandStrings()
  if (!search.hasFilters) return null
  const chips = activeFilterChips(search.filters, search.search, t)
  if (chips.length === 0) return null
  return (
    <fieldset
      aria-label={t.activeFilters}
      className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0 max-md:gap-y-2"
    >
      {chips.map((chip) => (
        <Button
          key={chip.id}
          data-filter-chip=""
          variant="secondary"
          size="sm"
          className={cn(
            'h-7 max-w-full rounded-full ps-3 pe-2 text-xs font-normal',
            phoneChipClass,
          )}
          aria-label={t.removeFilter(chip.label, chip.valueText)}
          onClick={() => search.setFilter(chip.key, chip.removeValue)}
        >
          <span className="text-muted-foreground">{chip.label}:</span>
          {chip.isText ? (
            <Truncate className="max-w-48 font-medium">
              {chip.valueText}
            </Truncate>
          ) : (
            <span className="font-medium">{chip.valueText}</span>
          )}
          <IconX data-icon="inline-end" />
        </Button>
      ))}
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          'h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground',
          phoneChipClass,
        )}
        onClick={search.clearFilters}
      >
        {t.clearFilters}
      </Button>
    </fieldset>
  )
}
