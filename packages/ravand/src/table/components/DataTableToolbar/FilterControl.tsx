import { useEffect, useEffectEvent, useState } from 'react'

import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@bonyad/ui/command'
import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@bonyad/ui/input-group'
import { NumberInput } from '@bonyad/ui/number-input'
import { toPersianDigits } from '@bonyad/ui/lib/persian'
import { Popover, PopoverContent, PopoverTrigger } from '@bonyad/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import { IconCheck, IconCirclePlus, IconSearch } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import {
  type FilterDef,
  formatDateRange,
  parseDateRange,
} from '../../search/tableSearch/tableSearch'

/** How long typing must pause before a text or number filter updates the URL. */
export const FILTER_DEBOUNCE_MS = 300

export interface FilterControlProps {
  filter: FilterDef
  value: unknown
  onValueChange: (value: unknown) => void
}

/** The control for one filter, picked from its schema (see `tableSearch`). */
export function FilterControl({
  filter,
  value,
  onValueChange,
}: FilterControlProps) {
  switch (filter.kind) {
    case 'text':
      return (
        <TextFilter
          filter={filter}
          value={value}
          onValueChange={onValueChange}
        />
      )
    case 'number':
      return (
        <NumberFilter
          filter={filter}
          value={value}
          onValueChange={onValueChange}
        />
      )
    case 'select':
    case 'boolean':
      return (
        <SelectFilter
          filter={filter}
          value={value}
          onValueChange={onValueChange}
        />
      )
    case 'multiSelect':
      return (
        <MultiSelectFilter
          filter={filter}
          value={value}
          onValueChange={onValueChange}
        />
      )
    case 'dateRange':
      return (
        <DateRangePicker
          aria-label={filter.label}
          placeholder={filter.placeholder ?? filter.label}
          className="w-auto"
          value={parseDateRange(value as string | undefined) ?? null}
          onValueChange={(range) => onValueChange(formatDateRange(range))}
        />
      )
  }
}

/** Local text that follows the URL value and reports it after a pause. */
function useDebouncedInput<T>(value: T, onValueChange: (value: T) => void) {
  const [draft, setDraft] = useState(value)
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    setDraft(value)
  }
  const report = useEffectEvent(onValueChange)
  useEffect(() => {
    if (draft === value) return
    const timer = setTimeout(() => report(draft), FILTER_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [draft, value])
  return [draft, setDraft] as const
}

function TextFilter({ filter, value, onValueChange }: FilterControlProps) {
  const [draft, setDraft] = useDebouncedInput(
    (value as string | undefined) ?? '',
    onValueChange,
  )
  return (
    <InputGroup className="w-full sm:w-64">
      <InputGroupAddon>
        <IconSearch />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={filter.label}
        placeholder={filter.placeholder ?? filter.label}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
      />
    </InputGroup>
  )
}

function NumberFilter({ filter, value, onValueChange }: FilterControlProps) {
  const [draft, setDraft] = useDebouncedInput(
    (value as number | undefined) ?? null,
    (next: number | null) => onValueChange(next ?? undefined),
  )
  return (
    <NumberInput
      aria-label={filter.label}
      placeholder={filter.placeholder ?? filter.label}
      className="w-32"
      value={draft}
      onValueChange={setDraft}
    />
  )
}

function SelectFilter({ filter, value, onValueChange }: FilterControlProps) {
  const options =
    filter.kind === 'boolean'
      ? { true: 'بله', false: 'خیر' }
      : (filter.options ?? {})
  const items = [
    { value: null, label: `${filter.label}: همه` },
    ...Object.entries(options).map(([key, label]) => ({ value: key, label })),
  ]
  const current = value === undefined || value === null ? null : String(value)
  return (
    <Select
      items={items}
      value={current}
      onValueChange={(next) =>
        onValueChange(
          next === null
            ? undefined
            : filter.kind === 'boolean'
              ? next === 'true'
              : next,
        )
      }
    >
      <SelectTrigger aria-label={filter.label} className="w-auto min-w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={String(item.value)} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** shadcn's faceted filter: a Popover with a searchable Command list of checkable options. */
function MultiSelectFilter({
  filter,
  value,
  onValueChange,
}: FilterControlProps) {
  const selected = new Set(Array.isArray(value) ? value.map(String) : [])
  const options = filter.options ?? {}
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
            variant="outline"
            className="border-dashed"
            aria-label={filter.label}
          />
        }
      >
        <IconCirclePlus data-icon="inline-start" />
        {filter.label}
        {selected.size > 0 && (
          <Badge
            variant="secondary"
            className="ms-1 rounded-sm px-1 font-normal"
          >
            {toPersianDigits(selected.size)}
          </Badge>
        )}
      </PopoverTrigger>
      <PopoverContent
        className="w-56 p-0"
        align="start"
        aria-label={filter.label}
      >
        <Command>
          <CommandInput placeholder={filter.label} />
          <CommandList>
            <CommandEmpty>موردی پیدا نشد</CommandEmpty>
            <CommandGroup>
              {Object.entries(options).map(([key, label]) => {
                const isSelected = selected.has(key)
                return (
                  <CommandItem
                    key={key}
                    value={label}
                    data-checked={isSelected || undefined}
                    onSelect={() => toggle(key)}
                  >
                    <span
                      className={cn(
                        'flex size-4 items-center justify-center rounded-sm border border-primary',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'opacity-50 [&_svg]:invisible',
                      )}
                    >
                      <IconCheck className="size-3" />
                    </span>
                    {label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
