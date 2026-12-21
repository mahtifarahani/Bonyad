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
