'use client'

import * as React from 'react'
import type { Numerals } from 'react-day-picker'
import { enUS } from 'react-day-picker/locale/en-US'

import { JalaliCalendar } from '@/components/bonyad/jalali-calendar'
import { useLocale } from '@/components/bonyad/locale'
import { Calendar } from '@/components/ui/calendar'
import { useDirection } from '@/components/bonyad/direction'
import { resolveLocale } from '@/lib/locale'
import { type UiStrings, useUiStrings } from '@/lib/ui-strings'

type CalendarProps = React.ComponentProps<typeof Calendar>
type WeekInfo = { firstDay: number }

/** The first day of the week, 0 (Sunday) to 6. Browsers without week data start on Sunday. */
function weekStart(locale: string): CalendarProps['weekStartsOn'] {
  const info = new Intl.Locale(locale) as Intl.Locale & {
    getWeekInfo?: () => WeekInfo
    weekInfo?: WeekInfo
  }
  const { firstDay = 7 } = info.getWeekInfo?.() ?? info.weekInfo ?? {}
  return (firstDay % 7) as CalendarProps['weekStartsOn']
}

/** Month and weekday names from `Intl`, so a language needs no date-fns locale of its own. */
function intlTexts(
  dateLocale: string,
  strings: UiStrings,
): Pick<CalendarProps, 'formatters' | 'labels'> {
  const formatter = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(dateLocale, options)
    return (date: Date) => format.format(date)
  }
  const month = formatter({ month: 'long', year: 'numeric' })
  const day = formatter({ dateStyle: 'full' })
  const short = formatter({ weekday: 'short' })
  const narrow = formatter({ weekday: 'narrow' })
  const dayLabel = (
    date: Date,
    modifiers?: { today?: boolean; selected?: boolean },
  ) =>
    [
      modifiers?.today && strings.Today,
      day(date),
      modifiers?.selected && strings.Selected,
    ]
      .filter(Boolean)
      .join(', ')
  return {
    formatters: {
      formatCaption: month,
      formatMonthDropdown: formatter({ month: 'short' }),
      formatYearDropdown: formatter({ year: 'numeric' }),
      // A column is about three letters wide; some languages' short names are whole words.
      formatWeekdayName: (date) =>
        short(date).length <= 3 ? short(date) : narrow(date),
    },
    labels: {
      labelDayButton: dayLabel,
      labelGridcell: dayLabel,
      labelGrid: month,
      labelWeekday: formatter({ weekday: 'long' }),
      labelNext: () => strings['Go to next month'],
      labelPrevious: () => strings['Go to previous month'],
      labelMonthDropdown: () => strings['Choose the month'],
      labelYearDropdown: () => strings['Choose the year'],
    },
  }
}

/** The date pickers' calendar: Jalali or Gregorian, in the language of `LocaleProvider`. */
export function PickerCalendar({
  formatters,
  labels,
  ...props
}: CalendarProps) {
  const { locale } = useLocale()
  const strings = useUiStrings()
  const direction = useDirection()
  const { dateLocale, language, region, calendar, numberingSystem } =
    React.useMemo(() => resolveLocale(locale), [locale])
  const jalali = calendar === 'persian'
  // DayPicker's own Persian and English texts read best; every other language comes from `Intl`.
  const builtIn = jalali
    ? language === 'fa' && region === 'IR'
    : language === 'en' && calendar === 'gregory'
  const texts = React.useMemo(
    () => (builtIn ? undefined : intlTexts(dateLocale, strings)),
    [builtIn, dateLocale, strings],
  )
  const shared: CalendarProps = {
    dir: direction,
    numerals: numberingSystem as Numerals,
    weekStartsOn: weekStart(locale),
    fixedWeeks: true,
    ...props,
    formatters: { ...texts?.formatters, ...formatters },
    labels: { ...texts?.labels, ...labels },
  }
  return jalali ? (
    <JalaliCalendar {...shared} />
  ) : (
    // Without a locale the month dropdown would speak the browser's language.
    <Calendar locale={enUS} {...shared} />
  )
}
