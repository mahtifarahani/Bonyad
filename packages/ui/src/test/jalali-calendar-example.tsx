// A month view: the shown month is controlled, and booked days are marked
import * as React from 'react'
import { CalendarDayButton } from '@/components/ui/calendar'
import { JalaliCalendar } from '@/components/bonyad/jalali-calendar'

// Outside the page component, so a day keeps its focus when the page renders again.
function BookingDay({
  children,
  ...props
}: React.ComponentProps<typeof CalendarDayButton>) {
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

export function BookingsMonth({ bookedDays }: { bookedDays: Date[] }) {
  // Always a `Date` in the shown month: load that month's bookings from it.
  const [month, setMonth] = React.useState(() => new Date())
  const [day, setDay] = React.useState<Date>()
  return (
    <JalaliCalendar
      mode="single"
      selected={day}
      onSelect={setDay}
      month={month}
      onMonthChange={setMonth}
      modifiers={{ booked: bookedDays }}
      modifiersClassNames={{ booked: '[&_button]:font-bold' }}
      components={{ DayButton: BookingDay }}
      className="[--cell-size:--spacing(12)]"
    />
  )
}
