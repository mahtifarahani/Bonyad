import { useState } from 'react'
import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'

const TODAY = new Date(2026, 11, 1)

export default function JalaliCalendarBasic() {
  const [date, setDate] = useState<Date | undefined>(
    () => new Date(2026, 11, 5),
  )

  return (
    <JalaliCalendar
      mode="single"
      today={TODAY}
      defaultMonth={TODAY}
      selected={date}
      onSelect={setDate}
      className="rounded-lg border"
    />
  )
}
