'use client'

import * as React from 'react'
import { IconCalendar } from '@tabler/icons-react'
import type { DateRange } from 'react-day-picker'
import { cn } from 'tailwind-variants'

import { useLocale } from '@/components/bonyad/locale'
import {
  DatePickerButton,
  useDatePickerControl,
} from '@/components/bonyad/shared/date-picker-control'
import { PickerCalendar } from '@/components/bonyad/shared/picker-calendar'
import { parseValidISODate } from '@/components/bonyad/shared/valid-date'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { toISODate } from '@/lib/locale'
import { useUiStrings } from '@/lib/ui-strings'

/** A date range as ISO dates (`yyyy-MM-dd`); `to` is missing until the second click. */
type DateRangeValue = { from: string; to?: string }

type DateRangePickerProps = Omit<
  React.ComponentProps<typeof Button>,
  'value' | 'defaultValue' | 'onChange'
> & {
  /** Selected range, or `null` for none (controlled). */
  value?: DateRangeValue | null
  /** Initial range when uncontrolled. */
  defaultValue?: DateRangeValue | null
  /** Called with the new range, or `null` when it is cleared. */
  onValueChange?: (value: DateRangeValue | null) => void
  /** Text shown when no range is selected (default `Pick a date range`, in the language of `LocaleProvider`). */
  placeholder?: string
  /** Months shown side by side (default: 1 on mobile, 2 from `md` up). */
  numberOfMonths?: number
  /** Show a clear button under the calendar while a range is selected. */
  clearable?: boolean
  /** The clear button's text (default `Clear`, in the language of `LocaleProvider`). */
  clearLabel?: string
  /** Text between the two dates on the trigger (default `' – '`, in Persian `' تا '`). */
  rangeSeparator?: string
  /** Formats each date shown on the trigger (default `Dec 1, 2026`, as `LocaleProvider`'s locale writes it). */
  formatDate?: (date: Date) => string
  /** Replaces the trigger's content (the calendar icon and the range or placeholder). */
  children?: React.ReactNode
  /**
   * Extra props for the calendar. `disabled` takes one react-day-picker matcher or an array of
   * them: `{ before: new Date() }` (no past days), `{ after: date }`, `{ dayOfWeek: [5] }`
   * (0 is Sunday, 5 Friday, 6 Saturday), a `Date`, or `(date) => boolean`. `min` and `max` limit
   * the days between the two ends: `max: 30` allows 31 days with both counted. A click past it
   * starts a new range.
   */
  calendarProps?: Omit<
    React.ComponentProps<typeof PickerCalendar>,
    'mode' | 'selected' | 'onSelect' | 'numberOfMonths'
  > & { min?: number; max?: number }
}

const toRange = (value: DateRangeValue | null): DateRange | undefined => {
  if (!value) return undefined
  const from = parseValidISODate(value.from)
  if (!from) return undefined
  const to = value.to ? parseValidISODate(value.to) : undefined
  return { from, to }
}

/**
 * A date-range picker: shadcn's range date-picker recipe. Like `DatePicker`, it
 * follows `LocaleProvider` (Jalali in `fa-IR`, Gregorian in `en-US`). The value is
 * `{ from, to }` in ISO dates (`yyyy-MM-dd`).
 * It shows two months side by side, one on mobile. `clearable` adds a clear
 * button under the calendar. Other props go to the trigger `Button`. UI SDK's agent bridge reads it
 * as a `date-picker` and sets `[from, to]` in ISO dates the calendar allows.
 *
 * @example
 * <DateRangePicker
 *   aria-label="بازهٔ تاریخ"
 *   value={range}
 *   onValueChange={setRange}
 * />
 *
 * @example
 * // A filter that can be cleared
 * <DateRangePicker aria-label="تاریخ ثبت" clearable value={range} onValueChange={setRange} />
 */
function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder: placeholderProp,
  numberOfMonths,
  clearable = false,
  clearLabel,
  rangeSeparator,
  formatDate: formatDateProp,
  calendarProps,
  children,
  className,
  disabled,
  ...props
}: DateRangePickerProps) {
  const strings = useUiStrings()
  const { locale, formatDate: formatLocalDate } = useLocale()
  const formatDate = formatDateProp ?? ((date) => formatLocalDate(date))
  const placeholder = placeholderProp ?? strings['Pick a date range']
  const separator = rangeSeparator ?? (/^fa\b/.test(locale) ? ' تا ' : ' – ')
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()
  const valueId = React.useId()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const current = value !== undefined ? value : uncontrolled
  const selected = toRange(current)

  const control = useDatePickerControl({
    mode: 'range',
    value: current ? [current.from, current.to ?? null] : null,
    onValueChange: (picked) => {
      const [from, to] = (picked ?? []) as [string?, (string | null)?]
      const next = from ? { from, to: to ?? undefined } : null
      if (value === undefined) setUncontrolled(next)
      onValueChange?.(next)
    },
    disabled,
    limits: calendarProps,
  })

  const label = selected?.from
    ? selected.to
      ? `${formatDate(selected.from)}${separator}${formatDate(selected.to)}`
      : formatDate(selected.from)
    : null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <DatePickerButton
            handle={control}
            // An app's own content is named by the app.
            valueId={children ? undefined : valueId}
            data-empty={!label || undefined}
            data-active={label ? '' : undefined}
            className={cn(
              'justify-start border-input bg-(--field-surface) px-2.5 font-normal hover:bg-(--field-surface) data-empty:text-muted-foreground dark:hover:bg-(--field-surface)',
              className,
            )}
            {...props}
          />
        }
      >
        {children ?? (
          <>
            <IconCalendar data-icon="inline-start" />
            <span
              id={valueId}
              data-agent-secret=""
              className="min-w-0 truncate"
            >
              {label ?? placeholder}
            </span>
          </>
        )}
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
          mode="range"
          selected={selected}
          defaultMonth={selected?.from}
          onSelect={(range, _day, _modifiers, event) =>
            control.api.pick(
              range?.from
                ? [toISODate(range.from), range.to ? toISODate(range.to) : null]
                : null,
              event.nativeEvent,
            )
          }
          numberOfMonths={numberOfMonths ?? (isMobile ? 1 : 2)}
          {...calendarProps}
        />
        {clearable && label && (
          <div className="flex justify-end border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(event) => {
                control.api.pick(null, event.nativeEvent)
                setOpen(false)
              }}
            >
              {clearLabel ?? strings.Clear}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { DateRangePicker }
export type { DateRangePickerProps, DateRangeValue }
