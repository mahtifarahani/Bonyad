import * as React from 'react'
import { IconCalendar } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { JalaliCalendar } from '@/components/bonyad/jalali-calendar'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { formatDate, parseISODate, toISODate } from '@/lib/persian'

type DatePickerProps = Omit<
  React.ComponentProps<typeof Button>,
  'value' | 'defaultValue' | 'onChange' | 'children'
> & {
  /** Selected date as ISO `yyyy-MM-dd`, or `null` for none (controlled). */
  value?: string | null
  /** Initial date when uncontrolled. */
  defaultValue?: string | null
  /** Called with the new ISO date, or `null` when the selection is cleared. */
  onValueChange?: (value: string | null) => void
  /** Text shown when no date is selected. */
  placeholder?: string
  /** Extra props for the calendar, e.g. `disabled={{ after: new Date() }}`. */
  calendarProps?: Omit<
    React.ComponentProps<typeof JalaliCalendar>,
    'mode' | 'selected' | 'onSelect'
  >
}

/**
 * A Jalali date picker: shadcn's date-picker recipe (Popover + Button +
 * Calendar) with `JalaliCalendar`. The value is an ISO date string
 * (`yyyy-MM-dd`), ready for APIs and zod; the button shows it in Persian.
 * Other props go to the trigger `Button` (id, name, aria-invalid, onBlur, …).
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
 *   <DatePicker id="delivery-date" value={date} onValueChange={setDate} />
 * </Field>
 */
function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder = 'انتخاب تاریخ',
  calendarProps,
  className,
  disabled,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value !== undefined ? value : uncontrolled
  const selected = current ? parseISODate(current) : undefined

  const select = (date: Date | undefined) => {
    const next = date ? toISODate(date) : null
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            variant="outline"
            data-slot="date-picker"
            data-empty={!selected || undefined}
            className={cn(
              'justify-start border-input bg-(--field-surface) px-2.5 font-normal hover:bg-(--field-surface) data-empty:text-muted-foreground dark:hover:bg-(--field-surface)',
              className,
            )}
            {...props}
          />
        }
      >
        <IconCalendar data-icon="inline-start" />
        {selected ? formatDate(selected) : <span>{placeholder}</span>}
      </PopoverTrigger>
      <PopoverContent
        ref={contentRef}
        aria-label={placeholder}
        className="w-auto p-0"
        align="start"
        // Start on the day DayPicker makes focusable (the selected day, else today).
        initialFocus={() =>
          contentRef.current?.querySelector<HTMLElement>(
            '[role="grid"] button[tabindex="0"]',
          ) ?? true
        }
      >
        <JalaliCalendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={select}
          {...calendarProps}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
export type { DatePickerProps }
