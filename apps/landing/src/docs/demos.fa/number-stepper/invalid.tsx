import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { NumberStepper } from '@bonyad/ui/number-stepper'

export default function NumberStepperInvalid() {
  return (
    <Field data-invalid className="w-full max-w-64">
      <FieldLabel htmlFor="number-stepper-invalid-limit">
        تعداد سفارش
      </FieldLabel>
      <NumberStepper
        id="number-stepper-invalid-limit"
        min={1}
        max={5}
        aria-invalid
        defaultValue={5}
      />
      <FieldError>به حداکثر موجودی انبار رسیدید.</FieldError>
    </Field>
  )
}
