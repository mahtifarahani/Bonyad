import * as React from 'react'
import { enUS } from 'react-day-picker/locale/en-US'

import { JalaliCalendar } from '@/components/bonyad/jalali-calendar'
import { Calendar } from '@/components/ui/calendar'
import { formatDate } from '@/lib/persian'
import { useUiLocale } from '@/lib/ui-strings'

/** The date pickers' calendar: Jalali in a Persian UI, Gregorian in an LTR one. */
export function PickerCalendar(props: React.ComponentProps<typeof Calendar>) {
  return useUiLocale() === 'fa' ? (
    <JalaliCalendar {...props} />
  ) : (
    // Without a locale the month dropdown would speak the browser's language.
    <Calendar locale={enUS} {...props} />
  )
}

const english = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** Formats the dates on a picker's trigger: `۱۰ آذر ۱۴۰۵` in Persian, `Dec 1, 2026` in LTR. */
export function useFormatPickerDate(): (date: Date) => string {
  return useUiLocale() === 'fa'
    ? (date) => formatDate(date)
    : (date) => english.format(date)
}
