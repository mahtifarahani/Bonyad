import { useState } from 'react'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'
import { Field, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DateRangePickerBasic() {
  const [range, setRange] = useState<DateRangeValue | null>({
    from: '2026-12-01',
    to: '2026-12-10',
  })

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-range-picker-basic-report">
        Report period
      </FieldLabel>
      <DateRangePicker
        id="date-range-picker-basic-report"
        value={range}
        onValueChange={setRange}
        calendarProps={{ today: TODAY }}
      />
    </Field>
  )
}
