import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberStepper } from '@bonyad/ui/number-stepper'

export default function NumberStepperBasic() {
  const [qty, setQty] = useState<number | null>(1)

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="number-stepper-basic-qty">تعداد</FieldLabel>
      <NumberStepper
        id="number-stepper-basic-qty"
        min={1}
        max={10}
        value={qty}
        onValueChange={setQty}
      />
      <FieldDescription>حداقل ۱ و حداکثر ۱۰ عدد.</FieldDescription>
    </Field>
  )
}
