import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { NumberStepper } from '@bonyad/ui/number-stepper'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Number Stepper',
  component: NumberStepper,
  decorators: [(Story) => <div className="w-64 p-6">{Story()}</div>],
} satisfies Meta<typeof NumberStepper>

export default meta
type Story = StoryObj<typeof meta>

function NumberStepperStates() {
  const [qty, setQty] = useState<number | null>(1)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="qty">تعداد</FieldLabel>
        <NumberStepper
          id="qty"
          min={1}
          max={10}
          value={qty}
          onValueChange={setQty}
        />
        <FieldDescription>حداقل ۱ و حداکثر ۱۰ عدد.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="pack">تعداد بسته</FieldLabel>
        <NumberStepper id="pack" min={0} max={20} step={2} defaultValue={4} />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="limit">سفارش</FieldLabel>
        <NumberStepper
          id="limit"
          min={1}
          max={5}
          aria-invalid
          defaultValue={5}
        />
        <FieldError>به حداکثر موجودی انبار رسیدید.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="locked-qty">تعداد قفل‌شده</FieldLabel>
        <NumberStepper id="locked-qty" disabled defaultValue={2} />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <NumberStepperStates /> }
