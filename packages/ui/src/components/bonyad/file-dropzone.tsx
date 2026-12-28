'use client'

import * as React from 'react'
import { IconFile, IconUpload, IconX } from '@tabler/icons-react'
import { fileInput } from '@ui-sdk/core/file-input'
import { type PartProps, usePart, usePrimitive } from '@ui-sdk/react/primitive'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item'
import { UiStringsContext, useUiStrings } from '@/lib/ui-strings'

type FileDropzoneProps = Omit<
  React.ComponentProps<'div'>,
  'defaultValue' | 'onChange' | 'title'
> & {
  /** Selected files (controlled). */
  value?: File[]
  /** Initial files when uncontrolled. */
  defaultValue?: File[]
  /** Called with the full list after files are added or removed. */
  onValueChange?: (files: File[]) => void
  /** File types for the picker, as in `<input accept>` (`image/*,.pdf`). */
  accept?: string
  /** Allow more than one file; otherwise a new file replaces the old one. */
  multiple?: boolean
  disabled?: boolean
  /** id of the "choose file" button, for `FieldLabel htmlFor`. */
  id?: string
  name?: string
  'aria-invalid'?: boolean
  /** The texts default to the language of `LocaleProvider`. */
  title?: React.ReactNode
  description?: React.ReactNode
  buttonLabel?: React.ReactNode
  /** Accessible label of each remove button; gets the file name (default `Remove a.pdf`). */
  removeLabel?: (file: File) => string
  /** Size shown under each file name (default `12 kB`, «۱۲ کیلوبایت» in Persian). */
  formatSize?: (bytes: number) => string
}

/**
 * A drop area for files plus the list of chosen files, built from shadcn's
 * `Empty` and `Item` on UI SDK's File Input. Files can be dropped or picked with the button (which is
 * what keyboard and screen-reader users reach). The value is `File[]`;
 * validate size and type in the form schema.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="invoice">فاکتور</FieldLabel>
 *   <FileDropzone id="invoice" accept="image/*,.pdf" value={files} onValueChange={setFiles} />
 * </Field>
 */
function FileDropzone({
  value,
  defaultValue = [],
  onValueChange,
  accept,
  multiple = false,
  disabled = false,
  id,
  name,
  'aria-invalid': ariaInvalid,
  title = React.use(UiStringsContext)['Drop a file here'],
  description = React.use(UiStringsContext)[
    'Or choose one with the button below'
  ],
  buttonLabel = React.use(UiStringsContext)['Choose file'],
  removeLabel,
  formatSize,
  className,
  ...props
}: FileDropzoneProps) {
  const strings = useUiStrings()
  const { locale, formatNumber } = useLocale()
  const sizeText =
    formatSize ??
    ((bytes: number) => {
      const megabytes = bytes >= 1024 * 1024
      return formatNumber(
        megabytes ? bytes / 1024 / 1024 : Math.max(1, Math.round(bytes / 1024)),
        {
          style: 'unit',
          unit: megabytes ? 'megabyte' : 'kilobyte',
          unitDisplay: /^fa\b/.test(locale) ? 'long' : 'short',
          maximumFractionDigits: 1,
        },
      )
    })
  const [dragging, setDragging] = React.useState(false)
  // UI SDK's File Input holds the files, so its agent bridge sees them. Its `accept` is left out: it
  // would refuse a dropped file, and here the form's schema does that. Its announcements are English.
  const picker = usePrimitive(fileInput, {
    value,
    // Only without a `value`: a form reset goes back to it.
    defaultValue: value ? undefined : defaultValue,
    onValueChange: (files) => onValueChange?.(files),
    multiple,
    disabled,
    announcement: () => null,
  })

  return usePart(
    picker,
    'root',
    {},
    {
      className: cn('flex flex-col gap-2', className),
      ...props,
      // Its own name, in place of UI SDK's `file-input`.
      render: <div data-slot="file-dropzone" />,
      children: ({ value: files }) => (
        <>
          <Empty
            data-dragging={dragging || undefined}
            data-disabled={disabled || undefined}
            data-invalid={ariaInvalid || undefined}
            className="group/dropzone border border-dashed p-6 transition-[color,background-color,border-color,box-shadow] duration-150 data-dragging:border-primary data-dragging:bg-primary/5 data-disabled:opacity-50 data-invalid:border-destructive md:p-6"
            onDragOver={(event) => {
              event.preventDefault()
              if (!disabled) setDragging(true)
            }}
            onDragLeave={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setDragging(false)
              }
            }}
            onDrop={(event) => {
              event.preventDefault()
              setDragging(false)
              if (disabled) return
              picker.api.addFiles([...event.dataTransfer.files], {
                reason: 'drop',
                event: event.nativeEvent,
              })
            }}
          >
            <EmptyHeader>
              <EmptyMedia
                variant="icon"
                className="transition-transform duration-150 group-data-dragging/dropzone:-translate-y-0.5 group-data-dragging/dropzone:scale-105 motion-reduce:transform-none"
              >
                <IconUpload />
              </EmptyMedia>
              <EmptyTitle>{title}</EmptyTitle>
              <EmptyDescription>{description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Trigger
                id={id}
                render={<Button type="button" variant="outline" size="sm" />}
                aria-invalid={ariaInvalid}
              >
                {buttonLabel}
              </Trigger>
              <NativeInput
                name={name}
                accept={accept}
                className="sr-only"
                // Out of UI SDK's inline style, which no pointer reaches.
                render={<input style={{ pointerEvents: 'auto' }} />}
              />
            </EmptyContent>
          </Empty>
          {files.length > 0 && (
            <ItemGroup>
              {files.map((file, index) => (
                <Item
                  key={`${file.name}-${file.lastModified}-${index}`}
                  // shadcn's ItemGroup is a div with role="list", so each Item says listitem.
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
                  role="listitem"
                  variant="outline"
                  size="sm"
                >
                  <ItemMedia variant="icon">
                    <IconFile />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle className="break-all">{file.name}</ItemTitle>
                    <ItemDescription>{sizeText(file.size)}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={
                        removeLabel?.(file) ?? `${strings.Remove} ${file.name}`
                      }
                      disabled={disabled}
                      onClick={(event) =>
                        picker.api.removeFile(file, {
                          reason: 'remove-press',
                          event: event.nativeEvent,
                        })
                      }
                    >
                      <IconX />
                    </Button>
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          )}
        </>
      ),
    },
  )
}

function Trigger(props: PartProps<'button'>) {
  return usePart(fileInput, 'trigger', {}, props, 'button')
}

/** The hidden input that opens the picker. */
function NativeInput(props: PartProps<'input'>) {
  return usePart(fileInput, 'input', {}, props, 'input')
}

export { FileDropzone }
export type { FileDropzoneProps }
