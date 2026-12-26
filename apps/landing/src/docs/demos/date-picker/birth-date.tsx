import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DatePickerBirthDate() {
  const [birthDate, setBirthDate] = useState<string | null>(null)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-picker-birth-date">Date of birth</FieldLabel>
      <DatePicker
        id="date-picker-birth-date"
        value={birthDate}
        onValueChange={setBirthDate}
        calendarProps={{
          today: TODAY,
          defaultMonth: TODAY,
          captionLayout: 'dropdown',
          startMonth: new Date(1930, 0),
          endMonth: TODAY,
          disabled: { after: TODAY },
        }}
      />
      <FieldDescription>
        Pick the month and year from dropdowns.
      </FieldDescription>
    </Field>
  )
}
