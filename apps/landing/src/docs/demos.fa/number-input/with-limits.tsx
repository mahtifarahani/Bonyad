import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export default function NumberInputWithLimits() {
  const [seats, setSeats] = useState<number | null>(3)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="number-input-limits-seats">تعداد صندلی</FieldLabel>
      <NumberInput
        id="number-input-limits-seats"
        min={1}
        max={10}
        step={1}
        value={seats}
        onValueChange={setSeats}
      />
      <FieldDescription>
        از ۱ تا ۱۰؛ با کلیدهای بالا و پایین قابل تغییر است.
      </FieldDescription>
    </Field>
  )
}
