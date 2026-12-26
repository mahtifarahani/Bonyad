import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberInput } from '@bonyad/ui/number-input'

export default function NumberInputWithLimits() {
  const [seats, setSeats] = useState<number | null>(3)

  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="number-input-limits-seats">Seats</FieldLabel>
      <NumberInput
        id="number-input-limits-seats"
        min={1}
        max={10}
        step={1}
        value={seats}
        onValueChange={setSeats}
      />
      <FieldDescription>
        From 1 to 10; the up and down arrow keys change it.
      </FieldDescription>
    </Field>
  )
}
