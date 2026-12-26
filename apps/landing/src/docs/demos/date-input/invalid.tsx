import { DateInput } from '@bonyad/ui/date-input'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'

export default function DateInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-64">
      <FieldLabel htmlFor="date-input-invalid-invoice">Invoice date</FieldLabel>
      <DateInput
        id="date-input-invalid-invoice"
        aria-invalid
        max="2026-12-01"
        defaultValue="2026-12-27"
      />
      <FieldError>The date can’t be after December 1.</FieldError>
    </Field>
  )
}
