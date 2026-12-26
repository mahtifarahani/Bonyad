import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { NumberStepper } from '@bonyad/ui/number-stepper'

export default function NumberStepperWithStep() {
  const [packs, setPacks] = useState<number | null>(4)

  return (
    <Field className="w-full max-w-64">
      <FieldLabel htmlFor="number-stepper-step-pack">تعداد بسته</FieldLabel>
      <NumberStepper
        id="number-stepper-step-pack"
        min={0}
        max={20}
        step={2}
        value={packs}
        onValueChange={setPacks}
      />
      <FieldDescription>افزایش و کاهش در گام‌های ۲ تایی.</FieldDescription>
    </Field>
  )
}
