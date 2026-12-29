'use client'

import type { ComponentProps } from 'react'

import {
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteList,
  Autocomplete as UiAutocomplete,
} from '@bonyad/ui/autocomplete'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type AutocompleteProps = Omit<
  Bound<ComponentProps<typeof UiAutocomplete>>,
  'children'
> &
  Pick<
    ComponentProps<typeof AutocompleteInput>,
    'placeholder' | 'dir' | 'inputMode' | 'showClear' | 'showTrigger'
  > &
  FieldOptions

/**
 * `Autocomplete` as a form field → `string`: free text with suggestions. The value is the text, also
 * one that isn't in `items`. When the answer must be one of the options, or has an id, use
 * `field.Combobox` (or `field.AsyncCombobox`).
 *
 * Suggestions from a server: pass the results as `items` with `filter={false}` and a `status`; the
 * text to search is `field.state.value`.
 *
 * @example
 * <form.AppField name="jobTitle">
 *   {(field) => <field.Autocomplete label="عنوان شغلی" items={['کارشناس فروش', 'حسابدار']} />}
 * </form.AppField>
 */
export function Autocomplete({
  label,
  description,
  required,
  placeholder,
  dir,
  inputMode,
  showClear,
  showTrigger,
  ...props
}: AutocompleteProps) {
  const field = useFieldProps<string>({
    label,
    description,
    required,
    emptyValue: '',
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiAutocomplete
        {...props}
        name={field.name}
        value={field.value ?? ''}
        onValueChange={(value) => field.onChange(value)}
      >
        <AutocompleteInput
          id={field.id}
          placeholder={placeholder}
          dir={dir}
          inputMode={inputMode}
          showClear={showClear}
          showTrigger={showTrigger}
          onBlur={field.onBlur}
          aria-invalid={field.invalid || undefined}
          aria-describedby={field.describedBy}
        />
        <AutocompleteContent>
          {/* Local suggestions just close: the text is fine without one. */}
          {props.status && <AutocompleteEmpty />}
          <AutocompleteList />
        </AutocompleteContent>
      </UiAutocomplete>
    </FieldFrame>
  )
}
