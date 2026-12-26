import { useState, type ComponentProps } from 'react'
import { CalendarDayButton } from '@bonyad/ui/calendar'
import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'

const TODAY = new Date(2026, 11, 1)
const BOOKED_DAYS = [new Date(2026, 11, 5), new Date(2026, 11, 9)]

// Defined outside the parent so a focused day stays focused across renders.
function BookingDay({
  children,
  ...props
}: ComponentProps<typeof CalendarDayButton>) {
  const { booked } = props.modifiers
  const label = props['aria-label']
  return (
    <CalendarDayButton
      {...props}
      aria-label={booked ? `${label}، رزرو شده` : label}
    >
      {children}
      {booked && <i className="size-1 rounded-full bg-current" />}
    </CalendarDayButton>
  )
}

export default function JalaliCalendarMarkedDays() {
  const [month, setMonth] = useState(TODAY)
  const [day, setDay] = useState<Date | undefined>(() => new Date(2026, 11, 5))

  return (
    <JalaliCalendar
      mode="single"
      today={TODAY}
      selected={day}
      onSelect={setDay}
      month={month}
      onMonthChange={setMonth}
      modifiers={{ booked: BOOKED_DAYS }}
      modifiersClassNames={{ booked: '[&_button]:font-bold' }}
      components={{ DayButton: BookingDay }}
      className="rounded-lg border [--cell-size:--spacing(10)]"
    />
  )
}
