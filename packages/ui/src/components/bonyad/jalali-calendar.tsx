'use client'

import * as React from 'react'
import { faIR, getDateLib } from '@daypicker/persian'

import { Calendar } from '@/components/ui/calendar'

type CalendarProps = React.ComponentProps<typeof Calendar>

/**
 * shadcn's `Calendar` in the Jalali (Solar Hijri) calendar: Persian month and
 * weekday names, Persian digits, weeks starting on Saturday, right to left.
 * Every `Calendar` / DayPicker prop works; dates in and out are plain `Date`s.
 *
 * @example
 * const [date, setDate] = React.useState<Date>()
 * <JalaliCalendar mode="single" selected={date} onSelect={setDate} />
 *
 * @example
 * // A month view: the shown month is controlled, and booked days are marked
 * import * as React from 'react'
 * import { CalendarDayButton } from '@bonyad/ui/calendar'
 * import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'
 *
 * // Outside the page component, so a day keeps its focus when the page renders again.
 * function BookingDay({
 *   children,
 *   ...props
 * }: React.ComponentProps<typeof CalendarDayButton>) {
 *   const { booked } = props.modifiers
 *   const label = props['aria-label']
 *   return (
 *     <CalendarDayButton
 *       {...props}
 *       aria-label={booked ? `${label}، رزرو شده` : label}
 *     >
 *       {children}
 *       {booked && <i className="size-1 rounded-full bg-current" />}
 *     </CalendarDayButton>
 *   )
 * }
 *
 * export function BookingsMonth({ bookedDays }: { bookedDays: Date[] }) {
 *   // Always a `Date` in the shown month: load that month's bookings from it.
 *   const [month, setMonth] = React.useState(() => new Date())
 *   const [day, setDay] = React.useState<Date>()
 *   return (
 *     <JalaliCalendar
 *       mode="single"
 *       selected={day}
 *       onSelect={setDay}
 *       month={month}
 *       onMonthChange={setMonth}
 *       modifiers={{ booked: bookedDays }}
 *       modifiersClassNames={{ booked: '[&_button]:font-bold' }}
 *       components={{ DayButton: BookingDay }}
 *       className="[--cell-size:--spacing(12)]"
 *     />
 *   )
 * }
 */
function JalaliCalendar({
  locale = faIR,
  numerals = 'arabext',
  dir = 'rtl',
  formatters,
  ...props
}: CalendarProps) {
  const dateLib = React.useMemo(
    () =>
      getDateLib({
        locale: { ...faIR, ...locale },
        numerals,
        weekStartsOn: props.weekStartsOn,
      }),
    [locale, numerals, props.weekStartsOn],
  )

  return (
    <Calendar
      data-calendar="jalali"
      locale={locale}
      numerals={numerals}
      dir={dir}
      dateLib={dateLib}
      formatters={{
        // Narrow Persian weekday names (ش ی د …), as @daypicker/persian does.
        formatWeekdayName: (date) => dateLib.format(date, 'ccccc'),
        formatMonthDropdown: (date) => dateLib.format(date, 'LLLL'),
        ...formatters,
      }}
      {...props}
    />
  )
}

export { JalaliCalendar }
/** The props of `JalaliCalendar`: those of `Calendar`. */
export type { CalendarProps as JalaliCalendarProps }
