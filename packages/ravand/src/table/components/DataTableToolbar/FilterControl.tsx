import { useEffect, useEffectEvent, useState } from 'react'

import { Badge } from '@bonyad/ui/badge'
import { Button, buttonVariants } from '@bonyad/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@bonyad/ui/command'
import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@bonyad/ui/input-group'
import { NumberInput } from '@bonyad/ui/number-input'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from '@bonyad/ui/select'
import { Separator } from '@bonyad/ui/separator'
import {
  IconCheck,
  IconCirclePlus,
  IconSearch,
  IconX,
} from '@tabler/icons-react'
import { cn, tv } from 'tailwind-variants'

import { type RavandStrings, useRavandStrings } from '../../../app'
import {
  type FilterDef,
  formatDateRange,
  parseDateRange,
} from '../../search/tableSearch/tableSearch'

/** How long typing must pause before a text or number filter updates the URL. */
export const FILTER_DEBOUNCE_MS = 300

/**
 * The one look of every filter that opens something (select, multi-select, date range): an outline
 * Button, dashed while empty, tinted with the brand colour once set. It also undoes what the form
 * inputs add for themselves (muted empty text). Fill it with `FilterTriggerContent`; style a new
 * kind of filter here, not on its control.
 */
export const filterTrigger = tv({
  base: [
    buttonVariants({ variant: 'outline' }),
    'justify-start ps-3 pe-4 font-normal data-empty:text-foreground data-placeholder:text-foreground',
  ],
  variants: {
    active: {
      false: 'border-dashed',
      true: 'border-primary/40 bg-primary/5 hover:bg-primary/10 dark:bg-primary/10',
    },
    fullWidth: { true: 'w-full' },
  },
  defaultVariants: { active: false },
})

export interface FilterControlProps {
  filter: FilterDef
  value: unknown
  onValueChange: (value: unknown) => void
  /** The control's id, for a visible `<label htmlFor>`. */
  id?: string
  /** Stretch the control to its container (the mobile filter drawer). */
  fullWidth?: boolean
}

/** The control for one filter, picked from its schema (see `tableSearch`). */
export function FilterControl(props: FilterControlProps) {
  switch (props.filter.kind) {
    case 'text':
      return <TextFilter {...props} />
    case 'number':
      return <NumberFilter {...props} />
    case 'select':
    case 'boolean':
      return <SelectFilter {...props} />
    case 'multiSelect':
      return <MultiSelectFilter {...props} />
    case 'dateRange':
      return <DateRangeFilter {...props} />
  }
}

/** A select or boolean filter's options: value → label. */
export function filterOptions(
  filter: FilterDef,
  t: RavandStrings,
): Record<string, string> {
  return filter.kind === 'boolean'
    ? { true: t.yes, false: t.no }
    : (filter.options ?? {})
}

/** The URL value for a select option: booleans go back to `true` / `false`. */
export function optionValue(filter: FilterDef, option: string | null) {
  if (option === null) return undefined
  return filter.kind === 'boolean' ? option === 'true' : option
}

/** Local text that follows the URL value and reports it after a pause (and on unmount if dirty). */
function useDebouncedInput<T>(value: T, onValueChange: (value: T) => void) {
  const [draft, setDraft] = useState(value)
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    setDraft(value)
  }
  const report = useEffectEvent(onValueChange)
  const flush = useEffectEvent(() => {
    if (draft !== value) onValueChange(draft)
  })
  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => report(draft), FILTER_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, value])
  useEffect(() => () => flush(), [])
  return [draft, setDraft] as const
}

function TextFilter({
  filter,
  value,
  onValueChange,
  fullWidth,
  id,
}: FilterControlProps) {
  const t = useRavandStrings()
  const [draft, setDraft] = useDebouncedInput(
    (value as string | undefined) ?? '',
    onValueChange,
  )
  return (
    <InputGroup className={fullWidth ? 'w-full' : 'w-full sm:w-64'}>
      <InputGroupAddon>
        <IconSearch />
      </InputGroupAddon>
      <InputGroupInput
        id={id}
        type="search"
        aria-label={filter.label}
        placeholder={filter.placeholder ?? filter.label}
        className="[&::-webkit-search-cancel-button]:appearance-none"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
      {draft !== '' && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={t.clear}
            onClick={() => {
              // Clearing is a deliberate act: skip the debounce.
              setDraft('')
              onValueChange(undefined)
            }}
          >
            <IconX />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

function NumberFilter({
  filter,
  value,
  onValueChange,
  fullWidth,
  id,
}: FilterControlProps) {
  const [draft, setDraft] = useDebouncedInput(
    (value as number | undefined) ?? null,
    (next: number | null) => onValueChange(next ?? undefined),
  )
  return (
    <NumberInput
      id={id}
      aria-label={filter.label}
      placeholder={filter.placeholder ?? filter.label}
      className={fullWidth ? 'w-full' : 'w-36'}
      value={draft}
      onValueChange={setDraft}
    />
  )
}

/** What every `filterTrigger` shows: ⊕ and the label, then the picked values. */
function FilterTriggerContent({
  label,
  values,
}: {
  label: string
  values: string[]
}) {
  return (
    <>
      <IconCirclePlus data-icon="inline-start" />
      {label}
      {values.length > 0 && (
        <>
          <Separator
            orientation="vertical"
            className="mx-1 h-4 data-vertical:self-center"
          />
          {values.map((value, index) => (
            <Badge
              // Two options can share a label, so the label is not a key.
              key={index}
              variant="secondary"
              className="rounded-sm px-1.5 font-normal"
            >
              {value}
            </Badge>
          ))}
        </>
      )}
    </>
  )
}

function SelectFilter({
  filter,
  value,
  onValueChange,
  fullWidth,
  id,
}: FilterControlProps) {
  const t = useRavandStrings()
  const options = filterOptions(filter, t)
  const items = [
    { value: null, label: t.filterAll(filter.label) },
    ...Object.entries(options).map(([key, label]) => ({ value: key, label })),
  ]
  const current = value === undefined || value === null ? null : String(value)
  const active = current !== null
  return (
    <Select
      items={items}
      value={current}
      onValueChange={(next) => onValueChange(optionValue(filter, next))}
    >
      <SelectTrigger
        id={id}
        aria-label={filter.label}
        data-active={active ? '' : undefined}
        className={cn(
          filterTrigger({ active, fullWidth }),
          // SelectTrigger always ends with a chevron; the other filters have none.
          '[&>svg:last-child]:hidden',
        )}
      >
        <FilterTriggerContent
          label={filter.label}
          values={current === null ? [] : [options[current] ?? current]}
        />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={String(item.value)} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

/**
 * shadcn's faceted filter: a Popover with a searchable Command list of checkable options. The
 * trigger shows the picked options (or their count past two).
 */
function MultiSelectFilter({
  filter,
  value,
  onValueChange,
  fullWidth,
  id,
}: FilterControlProps) {
  const t = useRavandStrings()
  const selected = new Set(Array.isArray(value) ? value.map(String) : [])
  const options = filter.options ?? {}
  const active = selected.size > 0
  const toggle = (key: string) => {
    const next = new Set(selected)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    onValueChange([...next])
  }
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            data-active={active ? '' : undefined}
            className={filterTrigger({ active, fullWidth })}
          />
        }
      >
        <FilterTriggerContent
          label={filter.label}
          values={
            selected.size > 2
              ? [t.formatNumber(selected.size)]
              : [...selected].map((key) => options[key] ?? key)
          }
        />
      </PopoverTrigger>
      <PopoverContent
        className="w-56 p-0"
        align="start"
        aria-label={filter.label}
      >
        <Command>
          <CommandInput placeholder={filter.label} />
          {/* Outside the list: a listbox holds only its options. */}
          <CommandEmpty>{t.noMatches}</CommandEmpty>
          <CommandList>
            <CommandGroup>
              {Object.entries(options).map(([key, label]) => {
                const isSelected = selected.has(key)
                return (
                  <CommandItem
                    key={key}
                    value={label}
                    className="cursor-pointer"
                    onSelect={() => toggle(key)}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded-[5px] border transition-colors',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-(--control-border-strong) bg-(--field-surface)',
                      )}
                    >
                      <IconCheck
                        // At 12px the default stroke is a 1px hairline.
                        stroke={3}
                        className={cn(
                          'size-3 text-primary-foreground! transition-[opacity,transform] duration-150 motion-reduce:transition-opacity',
                          isSelected
                            ? 'scale-100 opacity-100'
                            : 'scale-50 opacity-0 motion-reduce:scale-100',
                        )}
                      />
                    </span>
                    {label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
            {active && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem
                    onSelect={() => onValueChange([])}
                    className="cursor-pointer justify-center text-center text-muted-foreground hover:text-foreground [&>svg]:hidden"
                  >
                    {t.clear}
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function DateRangeFilter({
  filter,
  value,
  onValueChange,
  fullWidth,
  id,
}: FilterControlProps) {
  const t = useRavandStrings()
  const range = parseDateRange(value as string | undefined) ?? null
  const rangeText = range
    ? t.dateRangeLabel(
        t.formatDate(range.from),
        range.to ? t.formatDate(range.to) : undefined,
      )
    : null
  return (
    <DateRangePicker
      id={id}
      aria-label={
        rangeText ? t.filterValue(filter.label, rangeText) : filter.label
      }
      placeholder={filter.placeholder ?? filter.label}
      clearable
      clearLabel={t.clear}
      rangeSeparator={t.dateRangeSeparator}
      formatDate={t.formatDate}
      // The calendar counts the days between the two ends; `maxDays` counts both ends.
      calendarProps={filter.maxDays ? { max: filter.maxDays - 1 } : undefined}
      className={filterTrigger({ active: range !== null, fullWidth })}
      value={range}
      onValueChange={(next) => onValueChange(formatDateRange(next))}
    >
      <FilterTriggerContent
        label={rangeText ? filter.label : (filter.placeholder ?? filter.label)}
        values={rangeText ? [rangeText] : []}
      />
    </DateRangePicker>
  )
}
