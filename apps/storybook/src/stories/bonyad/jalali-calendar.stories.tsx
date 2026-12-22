import * as React from 'react'
import { CalendarDayButton } from '@bonyad/ui/calendar'
import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { STORY_TODAY } from './fixtures'

const meta = {
  title: 'Bonyad/Jalali Calendar',
  component: JalaliCalendar,
  args: {
    today: STORY_TODAY,
    defaultMonth: STORY_TODAY,
    className: 'rounded-lg border',
  },
} satisfies Meta<typeof JalaliCalendar>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
  args: { mode: 'single', selected: new Date(2026, 11, 5) },
}

export const Range: Story = {
  args: {
    mode: 'range',
    numberOfMonths: 2,
    selected: { from: new Date(2026, 11, 3), to: new Date(2026, 11, 12) },
  },
}

export const DisabledFuture: Story = {
  args: { mode: 'single', disabled: { after: STORY_TODAY } },
}

export const Dropdowns: Story = {
  args: { mode: 'single', captionLayout: 'dropdown' },
}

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

function BookingsMonth() {
  const [month, setMonth] = React.useState(STORY_TODAY)
  const [day, setDay] = React.useState<Date>()
  return (
    <JalaliCalendar
      mode="single"
      today={STORY_TODAY}
      selected={day}
      onSelect={setDay}
      month={month}
      onMonthChange={setMonth}
      modifiers={{ booked: [new Date(2026, 11, 5), new Date(2026, 11, 9)] }}
      modifiersClassNames={{ booked: '[&_button]:font-bold' }}
      components={{ DayButton: BookingDay }}
      className="rounded-lg border [--cell-size:--spacing(12)]"
    />
  )
}

/** A controlled month with marked days, as a page of bookings shows it. */
export const MarkedDays: Story = { render: () => <BookingsMonth /> }
