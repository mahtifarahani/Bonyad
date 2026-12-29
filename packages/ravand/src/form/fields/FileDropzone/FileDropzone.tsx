'use client'

import type { ComponentProps } from 'react'

import { FileDropzone as UiFileDropzone } from '@bonyad/ui/file-dropzone'

import { useFieldProps } from '../../hooks/useFieldProps/useFieldProps'
import { type Bound, FieldFrame, type FieldOptions } from '../FieldFrame'

export type FileDropzoneProps = Omit<
  Bound<ComponentProps<typeof UiFileDropzone>>,
  'title'
> &
  FieldOptions & {
    /** The drop area's heading (the field's `label` is the form label). */
    dropTitle?: ComponentProps<typeof UiFileDropzone>['title']
  }

/**
 * `FileDropzone` as a form field → `File[]`. Takes `dropTitle` for the drop area's heading
 * (where `@bonyad/ui/file-dropzone` uses `title`), because `label` is the form field's label.
 * Validate size and type in the schema.
 *
 * @example
 * <form.AppField name="invoices">
 *   {(field) => (
 *     <field.FileDropzone
 *       label="فاکتورها"
 *       dropTitle="فایل‌ها را اینجا رها کنید"
 *       accept="image/*,.pdf"
 *       multiple
 *     />
 *   )}
 * </form.AppField>
 */
export function FileDropzone({
  label,
  description,
  required,
  dropTitle,
  ...props
}: FileDropzoneProps) {
  const field = useFieldProps<File[]>({
    label,
    description,
    describedBy: props['aria-describedby'],
    required,
    emptyValue: [],
  })
  return (
    <FieldFrame field={field} description={description}>
      <UiFileDropzone
        {...props}
        title={dropTitle}
        id={field.id}
        name={field.name}
        value={field.value ?? []}
        onValueChange={(files) => {
          field.onChange(files)
          field.onBlur()
        }}
        aria-invalid={field.invalid || undefined}
        aria-describedby={field.describedBy}
      />
    </FieldFrame>
  )
}
