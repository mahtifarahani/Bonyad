import * as React from 'react'
import { IconFile, IconUpload, IconX } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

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
import { formatNumber } from '@/lib/persian'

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
  title?: React.ReactNode
  description?: React.ReactNode
  buttonLabel?: React.ReactNode
  /** Accessible label of each remove button; gets the file name. */
  removeLabel?: (file: File) => string
  /** Size shown under each file name (default: Persian kilobytes / megabytes). */
  formatSize?: (bytes: number) => string
}

const formatPersianSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${formatNumber(Math.max(1, Math.round(bytes / 1024)))} کیلوبایت`
    : `${formatNumber(bytes / 1024 / 1024, { maximumFractionDigits: 1 })} مگابایت`

/**
 * A drop area for files plus the list of chosen files, built from shadcn's
 * `Empty` and `Item`. Files can be dropped or picked with the button (which is
 * what keyboard and screen-reader users reach). The value is `File[]`;
 * validate size and type in the form schema.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="invoice">فاکتور</FieldLabel>
 *   <FileDropzone id="invoice" accept="image/*,.pdf" value={files} onValueChange={setFiles} />
 * </Field>
 *
 * @example
 * // An English app
 * <FileDropzone
 *   title="Drop a file here"
 *   formatSize={(bytes) => `${Math.max(1, Math.round(bytes / 1024))} KB`}
 *   value={files}
 *   onValueChange={setFiles}
 * />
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
  title = 'فایل را اینجا رها کنید',
  description = 'یا با دکمهٔ زیر انتخاب کنید',
  buttonLabel = 'انتخاب فایل',
  removeLabel = (file) => `حذف ${file.name}`,
  formatSize = formatPersianSize,
  className,
  ...props
}: FileDropzoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const files = value ?? uncontrolled

  const change = (next: File[]) => {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }
  const add = (added: File[]) => {
    if (disabled || added.length === 0) return
    change(multiple ? [...files, ...added] : added.slice(0, 1))
  }

  return (
    <div
      data-slot="file-dropzone"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    >
      <Empty
        data-dragging={dragging || undefined}
        data-disabled={disabled || undefined}
        data-invalid={ariaInvalid || undefined}
        className="group/dropzone border border-dashed p-6 transition-[color,background-color,border-color,box-shadow] duration-150 data-dragging:border-primary data-dragging:bg-primary/5 data-disabled:opacity-50 data-invalid:border-destructive md:p-6"
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          add([...event.dataTransfer.files])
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
          <Button
            id={id}
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            onClick={() => inputRef.current?.click()}
          >
            {buttonLabel}
          </Button>
          <input
            ref={inputRef}
            type="file"
            name={name}
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            tabIndex={-1}
            aria-hidden
            className="sr-only"
            onChange={(event) => {
              add([...(event.target.files ?? [])])
              event.target.value = ''
            }}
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
                <ItemDescription>{formatSize(file.size)}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={removeLabel(file)}
                  disabled={disabled}
                  onClick={() => change(files.filter((_, i) => i !== index))}
                >
                  <IconX />
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}

export { FileDropzone }
export type { FileDropzoneProps }
