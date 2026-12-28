import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { TimeInput } from '@bonyad/ui/time-input'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Time Input',
  component: TimeInput,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof TimeInput>

export default meta
type Story = StoryObj<typeof meta>

function TimeInputStates() {
  const [opensAt, setOpensAt] = useState<string | null>('08:30')
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="opens-at">ساعت شروع کار</FieldLabel>
        <TimeInput id="opens-at" value={opensAt} onValueChange={setOpensAt} />
        <FieldDescription dir="ltr" className="text-end">
          value: {String(opensAt)}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="delivery-time">ساعت تحویل</FieldLabel>
        <TimeInput id="delivery-time" />
      </Field>
      <Field>
        <FieldLabel htmlFor="call-time">ساعت تماس (۱۲ ساعته)</FieldLabel>
        <TimeInput id="call-time" hourCycle={12} defaultValue="14:30" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="pickup-time">ساعت مراجعه</FieldLabel>
        <TimeInput
          id="pickup-time"
          aria-invalid
          min="09:00"
          max="17:00"
          defaultValue="19:15"
        />
        <FieldError>انبار از ۹ تا ۱۷ باز است.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="closes-at">ساعت پایان کار</FieldLabel>
        <TimeInput id="closes-at" disabled defaultValue="17:00" />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <TimeInputStates /> }
