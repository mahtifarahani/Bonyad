'use client'

import * as React from 'react'
import { IconCalendar } from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import {
  DatePickerButton,
  useDatePickerControl,
} from '@/components/bonyad/shared/date-picker-control'
import { PickerCalendar } from '@/components/bonyad/shared/picker-calendar'
import { parseValidISODate } from '@/components/bonyad/shared/valid-date'
import type { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { toISODate } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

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
  /** Text shown when no date is selected (default `Pick a date`, in the language of `LocaleProvider`). */
  placeholder?: string
  /**
   * Extra props for the calendar. `disabled` takes one react-day-picker matcher or an array of
   * them: `{ before: new Date() }` (no past days), `{ after: date }`, `{ dayOfWeek: [5] }`
   * (0 is Sunday, 5 Friday, 6 Saturday), a `Date`, or `(date) => boolean`. For a birth date use
   * `captionLayout: 'dropdown'` with `startMonth` and `endMonth` (see the example).
   */
  calendarProps?: Omit<
    React.ComponentProps<typeof PickerCalendar>,
    'mode' | 'selected' | 'onSelect'
  >
}

/**
 * A date picker: shadcn's date-picker recipe (Popover + Button + Calendar). The
 * calendar, month names, digits and first weekday follow `LocaleProvider`:
 * Jalali in `fa-IR` (`۱۰ آذر ۱۴۰۵`), Gregorian in `en-US` (`Dec 1, 2026`) or
 * `de-DE` (`1. Dez. 2026`). The value is an ISO date string (`yyyy-MM-dd`) in
 * every language, ready for APIs and zod. Other props go to the trigger
 * `Button` (id, name, aria-invalid, onBlur, …). UI SDK's agent bridge reads it as a
 * `date-picker` and sets an ISO date the calendar allows.
 *
 * @example
 * <Field>
 *   <FieldLabel htmlFor="delivery-date">تاریخ تحویل</FieldLabel>
 *   <DatePicker id="delivery-date" value={date} onValueChange={setDate} />
 * </Field>
 *
 * @example
 * // A booking: no past days and no Fridays (today stays selectable)
 * <DatePicker
 *   aria-label="روز رزرو"
 *   value={date}
 *   onValueChange={setDate}
 *   calendarProps={{ disabled: [{ before: new Date() }, { dayOfWeek: [5] }] }}
 * />
 *
 * @example
 * // A birth date, or any date far away: month and year dropdowns. They need `startMonth` and `endMonth`
 * <DatePicker
 *   aria-label="تاریخ تولد"
 *   value={birthDate}
 *   onValueChange={setBirthDate}
 *   calendarProps={{
 *     captionLayout: 'dropdown',
 *     startMonth: new Date(1930, 0),
 *     endMonth: new Date(),
 *     disabled: { after: new Date() },
 *   }}
 * />
 */
function DatePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder: placeholderProp,
  calendarProps,
  className,
  disabled,
  ...props
}: DatePickerProps) {
  const strings = useUiStrings()
  const placeholder = placeholderProp ?? strings['Pick a date']
  const { formatDate } = useLocale()
  const [open, setOpen] = React.useState(false)
  const valueId = React.useId()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const current = value !== undefined ? value : uncontrolled
  const selected = current ? parseValidISODate(current) : undefined

  const control = useDatePickerControl({
    mode: 'single',
    value: current,
    onValueChange: (next) => {
      const date = next as string | null
      if (value === undefined) setUncontrolled(date)
      onValueChange?.(date)
    },
    disabled,
    limits: calendarProps,
  })

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <DatePickerButton
            handle={control}
            valueId={valueId}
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
        <span id={valueId} data-agent-secret="" className="min-w-0 truncate">
          {selected ? formatDate(selected) : placeholder}
        </span>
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
          )
        }
      >
        <PickerCalendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(date, _day, _modifiers, event) => {
            control.api.pick(date ? toISODate(date) : null, event.nativeEvent)
            setOpen(false)
          }}
          {...calendarProps}
        />
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker }
export type { DatePickerProps }
