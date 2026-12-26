import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DatePickerWithLimits() {
  const [date, setDate] = useState<string | null>(null)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-picker-limits-booking">Booking day</FieldLabel>
      <DatePicker
        id="date-picker-limits-booking"
        value={date}
        onValueChange={setDate}
        calendarProps={{
          today: TODAY,
          defaultMonth: TODAY,
          disabled: [{ before: TODAY }, { dayOfWeek: [0, 6] }],
        }}
      />
      <FieldDescription>Past days and weekends are disabled.</FieldDescription>
    </Field>
  )
}
