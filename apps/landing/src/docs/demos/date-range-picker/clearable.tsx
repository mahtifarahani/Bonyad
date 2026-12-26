import { useState } from 'react'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DateRangePickerClearable() {
  const [range, setRange] = useState<DateRangeValue | null>({
    from: '2026-12-03',
    to: '2026-12-12',
  })

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-range-picker-clearable-orders">
        Order date
      </FieldLabel>
      <DateRangePicker
        id="date-range-picker-clearable-orders"
        clearable
        value={range}
        onValueChange={setRange}
        calendarProps={{ today: TODAY }}
      />
      <FieldDescription>
        The clear button under the calendar empties the range.
      </FieldDescription>
    </Field>
  )
}
