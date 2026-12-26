import { useState } from 'react'
import { DateInput } from '@bonyad/ui/date-input'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'

export default function DateInputBasic() {
  const [birthDate, setBirthDate] = useState<string | null>('1992-03-20')

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="date-input-basic-birth">تاریخ تولد</FieldLabel>
      <DateInput
        id="date-input-basic-birth"
        value={birthDate}
        onValueChange={setBirthDate}
      />
      <FieldDescription>تایپ کنید یا کلیدهای جهت را بزنید.</FieldDescription>
    </Field>
  )
}
