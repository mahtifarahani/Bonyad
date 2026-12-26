import { useState } from 'react'
import {
  DateRangePicker,
  type DateRangeValue,
} from '@bonyad/ui/date-range-picker'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DateRangePickerWithLimits() {
  const [range, setRange] = useState<DateRangeValue | null>(null)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-range-picker-limits-stay">
        بازهٔ اقامت
      </FieldLabel>
      <DateRangePicker
        id="date-range-picker-limits-stay"
        value={range}
        onValueChange={setRange}
        calendarProps={{
          today: TODAY,
          defaultMonth: TODAY,
          disabled: { before: TODAY },
          min: 2,
          max: 14,
        }}
      />
      <FieldDescription>
        بدون روزهای گذشته؛ حداقل ۲ و حداکثر ۱۴ شب.
      </FieldDescription>
    </Field>
  )
}
