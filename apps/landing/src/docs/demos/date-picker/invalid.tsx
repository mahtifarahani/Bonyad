import { DatePicker } from '@bonyad/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'

const TODAY = new Date(2026, 11, 1)

export default function DatePickerInvalid() {
  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="date-picker-invalid-delivery">
        Delivery date
      </FieldLabel>
      <DatePicker
        id="date-picker-invalid-delivery"
        aria-invalid
        calendarProps={{ today: TODAY, defaultMonth: TODAY }}
      />
      <FieldError>Choose a delivery date.</FieldError>
    </Field>
  )
}
