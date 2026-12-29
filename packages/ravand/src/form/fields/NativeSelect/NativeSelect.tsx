'use client'

import type { ComponentProps } from 'react'

import {
  NativeSelectOption,
  NativeSelect as UiNativeSelect,
} from '@bonyad/ui/native-select'

import { useRavandStrings } from '../../../app'
import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'
import { type SelectOptions, toOptionList } from '../options'

export type NativeSelectProps = Omit<
  Bound<ComponentProps<typeof UiNativeSelect>>,
  'children'
> &
  FieldOptions & {
    /** Value → label, or a list of `{ value, label, disabled }` (numeric ids, a disabled option). */
    options: SelectOptions
    /** The empty first option. @default «انتخاب کنید» / "Select…" */
    placeholder?: string
  }

/**
 * shadcn `NativeSelect` (the browser's own `<select>`) → `string`, `undefined` when the empty
 * option is picked. Lighter than `Select`; best on mobile and in dense forms.
 *
 * @example
 * <form.AppField name="city">{(field) => <field.NativeSelect label="شهر" options={CITY_LABELS} />}</form.AppField>
 */
export function NativeSelect({
  label,
  description,
  required,
  options,
  placeholder,
  className,
  ...props
}: NativeSelectProps) {
  const t = useRavandStrings()
  const field = useFieldProps<string | undefined>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: undefined,
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiNativeSelect
        {...props}
        className={className ?? 'w-full'}
        id={field.id}
        name={field.name}
        value={field.value ?? ''}
        onChange={(event) => field.onChange(event.target.value || undefined)}
        onBlur={field.onBlur}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      >
        <NativeSelectOption value="">
          {placeholder ?? t.selectPlaceholder}
        </NativeSelectOption>
        {toOptionList(options).map((option) => (
          <NativeSelectOption
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </NativeSelectOption>
        ))}
      </UiNativeSelect>
    </FieldFrame>
  )
}
