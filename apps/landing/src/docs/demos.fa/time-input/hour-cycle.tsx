import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import { TimeInput } from '@bonyad/ui/time-input'

export default function TimeInputHourCycle() {
  return (
    <FieldGroup className="w-full max-w-64">
      <Field>
        <FieldLabel htmlFor="time-input-hour-cycle-24">۲۴ ساعته</FieldLabel>
        <TimeInput
          id="time-input-hour-cycle-24"
          hourCycle={24}
          defaultValue="14:30"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="time-input-hour-cycle-12">۱۲ ساعته</FieldLabel>
        <TimeInput
          id="time-input-hour-cycle-12"
          hourCycle={12}
          defaultValue="14:30"
        />
      </Field>
    </FieldGroup>
  )
}
