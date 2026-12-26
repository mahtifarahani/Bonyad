import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { TimeInput } from '@bonyad/ui/time-input'

export default function TimeInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-64">
      <FieldLabel htmlFor="time-input-invalid-pickup">ساعت مراجعه</FieldLabel>
      <TimeInput
        id="time-input-invalid-pickup"
        aria-invalid
        min="09:00"
        max="17:00"
        defaultValue="19:15"
      />
      <FieldError>انبار از ۹ تا ۱۷ باز است.</FieldError>
    </Field>
  )
}
