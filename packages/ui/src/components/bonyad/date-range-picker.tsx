import * as React from 'react'
import { IconCalendar } from '@tabler/icons-react'
import type { DateRange } from 'react-day-picker'
import { cn } from 'tailwind-variants'

import { JalaliCalendar } from '@/components/bonyad/jalali-calendar'
import { useIsMobile } from '@/hooks/use-mobile'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  formatDate as formatPersianDate,
  parseISODate,
  toISODate,
} from '@/lib/persian'

/** A date range as ISO dates (`yyyy-MM-dd`); `to` is missing until the second click. */
type DateRangeValue = { from: string; to?: string }

type DateRangePickerProps = Omit<
  React.ComponentProps<typeof Button>,
  'value' | 'defaultValue' | 'onChange' | 'children'
> & {
  /** Selected range, or `null` for none (controlled). */
  value?: DateRangeValue | null
  /** Initial range when uncontrolled. */
  defaultValue?: DateRangeValue | null
  /** Called with the new range, or `null` when it is cleared. */
  onValueChange?: (value: DateRangeValue | null) => void
  /** Text shown when no range is selected. */
  placeholder?: string
  /** Months shown side by side (default: 1 on mobile, 2 from `md` up). */
  numberOfMonths?: number
  /** Show a clear button under the calendar while a range is selected. */
  clearable?: boolean
  /** The clear button's text (default `'پاک کردن'`; e.g. `'Clear'` in English). */
  clearLabel?: string
  /** Text between the two dates on the trigger (default `' تا '`; e.g. `' – '` in English). */
  rangeSeparator?: string
  /** Formats each date shown on the trigger (default: Persian Jalali `formatDate`). */
  formatDate?: (date: Date) => string
  /** Extra props for the calendar, e.g. `disabled={{ after: new Date() }}`. */
  calendarProps?: Omit<
    React.ComponentProps<typeof JalaliCalendar>,
    'mode' | 'selected' | 'onSelect' | 'numberOfMonths'
  >
}

const toRange = (value: DateRangeValue | null): DateRange | undefined =>
  value
    ? {
        from: parseISODate(value.from),
        to: value.to ? parseISODate(value.to) : undefined,
      }
    : undefined

/**
 * A Jalali date-range picker: shadcn's range date-picker recipe with
 * `JalaliCalendar`. The value is `{ from, to }` in ISO dates (`yyyy-MM-dd`).
 * It shows two months side by side, one on mobile. `clearable` adds a clear
 * button under the calendar. Other props go to the trigger `Button`.
 *
 * @example
 * <DateRangePicker
 *   aria-label="بازهٔ تاریخ"
 *   value={range}
 *   onValueChange={setRange}
 * />
 *
 * @example
 * // An English app
 * <DateRangePicker aria-label="Date range" rangeSeparator=" – " value={range} onValueChange={setRange} />
 *
 * @example
 * // A filter that can be cleared
 * <DateRangePicker aria-label="تاریخ ثبت" clearable value={range} onValueChange={setRange} />
 */
function DateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  placeholder = 'انتخاب بازهٔ تاریخ',
  numberOfMonths,
  clearable = false,
  clearLabel = 'پاک کردن',
  rangeSeparator = ' تا ',
  formatDate = formatPersianDate,
  calendarProps,
  className,
  disabled,
  ...props
}: DateRangePickerProps) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const [open, setOpen] = React.useState(false)
  const isMobile = useIsMobile()
  const contentRef = React.useRef<HTMLDivElement>(null)
  const current = value !== undefined ? value : uncontrolled
  const selected = toRange(current)

  const select = (range: DateRange | undefined) => {
    const next = range?.from
      ? {
          from: toISODate(range.from),
          to: range.to ? toISODate(range.to) : undefined,
        }
      : null
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }

  const label = selected?.from
    ? selected.to
      ? `${formatDate(selected.from)}${rangeSeparator}${formatDate(selected.to)}`
      : formatDate(selected.from)
    : null

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        render={
          <Button
            variant="outline"
            data-slot="date-range-picker"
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
        <IconCalendar data-icon="inline-start" />
        {label ?? <span>{placeholder}</span>}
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
          mode="range"
          selected={selected}
          defaultMonth={selected?.from}
          onSelect={select}
          numberOfMonths={numberOfMonths ?? (isMobile ? 1 : 2)}
          {...calendarProps}
        />
        {clearable && label && (
          <div className="flex justify-end border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                select(undefined)
                setOpen(false)
              }}
            >
              {clearLabel}
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { DateRangePicker }
export type { DateRangePickerProps, DateRangeValue }
