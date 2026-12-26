import { useState } from 'react'
import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'

const TODAY = new Date(2026, 11, 1)

export default function JalaliCalendarRange() {
  const [range, setRange] = useState<{ from: Date | undefined; to?: Date }>(
    () => ({
      from: new Date(2026, 11, 3),
      to: new Date(2026, 11, 12),
    }),
  )

  return (
    <JalaliCalendar
      mode="range"
      today={TODAY}
      defaultMonth={TODAY}
      selected={range}
      onSelect={(next) => setRange(next ?? { from: undefined })}
      className="rounded-lg border"
    />
  )
}
