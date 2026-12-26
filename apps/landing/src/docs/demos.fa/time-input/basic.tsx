import { useState } from 'react'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { TimeInput } from '@bonyad/ui/time-input'

export default function TimeInputBasic() {
  const [opensAt, setOpensAt] = useState<string | null>('08:30')

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="time-input-basic-opens">ساعت شروع کار</FieldLabel>
      <TimeInput
        id="time-input-basic-opens"
        value={opensAt}
        onValueChange={setOpensAt}
      />
    </Field>
  )
}
