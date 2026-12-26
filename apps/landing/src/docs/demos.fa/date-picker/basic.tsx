import { useState } from 'react'
import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'

const TODAY = new Date(2026, 11, 1)

export default function DatePickerBasic() {
  const [date, setDate] = useState<string | null>('2026-12-01')
  const { formatDate } = useLocale()

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="date-picker-basic-delivery">تاریخ تحویل</FieldLabel>
      <DatePicker
        id="date-picker-basic-delivery"
        value={date}
        onValueChange={setDate}
        calendarProps={{ today: TODAY }}
      />
      <FieldDescription>
        {date
          ? `تاریخ انتخاب‌شده: ${formatDate(date)}`
          : 'تاریخی انتخاب نشده است.'}
      </FieldDescription>
    </Field>
  )
}
