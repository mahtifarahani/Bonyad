'use client'

import { useEffect, useState } from 'react'

import {
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Combobox as UiCombobox,
} from '@bonyad/ui/combobox'
import { useIsMobile } from '@bonyad/ui/hooks/use-mobile'
import { Spinner } from '@bonyad/ui/spinner'
import {
  keepPreviousData,
  type QueryKey,
  type UseQueryOptions,
  useQuery,
} from '@tanstack/react-query'

import { useErrors, useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { FieldFrame, type FieldOptions } from '../FieldFrame'
import { type SelectOption } from '../options'

export interface AsyncComboboxProps<
  TItem,
  TQueryKey extends QueryKey,
> extends FieldOptions {
  /** TanStack Query options for the typed text, e.g. `(text) => queryOptions({ … })`. */
  query: (text: string) => UseQueryOptions<TItem[], Error, TItem[], TQueryKey>
  /** Text shown for an option. */
  getLabel: (item: TItem) => string
  /** The option's id; this is the field's value. */
  getValue: (item: TItem) => string
  /** Label of the current value before any search (edit forms), e.g. `order.customerName`. */
  initialLabel?: string
  placeholder?: string
  disabled?: boolean
}

/** How long typing must pause before the query runs. */
const DEBOUNCE_MS = 300

/**
 * shadcn `Combobox` whose options are searched on the server → the picked option's id
 * (`string`, `undefined` when empty). Typing is debounced; the previous options stay visible
 * while the next search loads.
 *
 * @example
 * // api.ts
 * export const customersQuery = (text: string) =>
 *   queryOptions({
 *     queryKey: ['customers', text],
 *     queryFn: ({ signal }) => searchCustomers(text, { signal }),
 *   })
 * // form
 * <form.AppField name="customerId">
 *   {(field) => (
 *     <field.AsyncCombobox
 *       label="مشتری"
 *       query={customersQuery}
 *       getLabel={(c) => c.name}
 *       getValue={(c) => c.id}
 *       initialLabel={order?.customerName}
 *     />
 *   )}
 * </form.AppField>
 */
export function AsyncCombobox<TItem, TQueryKey extends QueryKey = QueryKey>({
  label,
  description,
  required,
  query,
  getLabel,
  getValue,
  initialLabel = '',
  placeholder,
  disabled,
}: AsyncComboboxProps<TItem, TQueryKey>) {
  const t = useRavandStrings()
  const errors = useErrors()
  const field = useFieldProps<string | undefined>({
    label,
    description,
    required,
    emptyValue: undefined,
  })
  // On phones the search field is inside the drawer and starts empty, not with the picked label.
  const isMobile = useIsMobile()
  const [search, setSearch] = useState(initialLabel)
  const text = useDebouncedValue(search, DEBOUNCE_MS)
  const options = useQuery({
    ...query(text),
    placeholderData: keepPreviousData,
  })

  // Labels of every option seen so far, so the picked id keeps its label after the list changes.
  const [labels, setLabels] = useState(
    () =>
      new Map(field.value && initialLabel ? [[field.value, initialLabel]] : []),
  )
  const [seen, setSeen] = useState<TItem[] | undefined>(undefined)
  if (options.data && options.data !== seen) {
    setSeen(options.data)
    setLabels((current) => {
      const next = new Map(current)
      for (const item of options.data ?? [])
        next.set(getValue(item), getLabel(item))
      return next
    })
  }

  return (
    <FieldFrame field={field} description={description}>
      <UiCombobox
        name={field.name}
        items={(options.data ?? []).map((item) => ({
          value: getValue(item),
          label: getLabel(item),
        }))}
        // The server filters; show every option it returns.
        filter={false}
        itemToLabel={(id: string) => labels.get(id) ?? id}
        // Not the raw id while the first options load without an `initialLabel`.
        value={
          field.value && (options.data || labels.has(field.value))
            ? field.value
            : null
        }
        onValueChange={(id: string | null) => field.onChange(id ?? undefined)}
        query={search}
        onQueryChange={(next) => setSearch(next)}
        onOpenChange={(open) => {
          if (!open) field.onBlur()
          else if (isMobile) setSearch('')
        }}
        disabled={disabled}
      >
        <ComboboxInput
          id={field.id}
          placeholder={placeholder}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
        />
        <ComboboxContent>
          <ComboboxEmpty>
            {options.isFetching ? (
              <Spinner aria-hidden />
            ) : options.isError ? (
              <span className="text-destructive">
                {errors.toMessage(options.error)}
              </span>
            ) : (
              t.noMatches
            )}
          </ComboboxEmpty>
          <ComboboxList>
            {({ value, label: optionLabel }: SelectOption) => (
              <ComboboxItem key={value} value={value} label={optionLabel}>
                {optionLabel}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </UiCombobox>
    </FieldFrame>
  )
}

function useDebouncedValue<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return debounced
}
