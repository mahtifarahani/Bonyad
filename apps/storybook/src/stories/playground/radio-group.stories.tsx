import { RadioGroup, RadioGroupItem } from '@bonyad/ui/radio-group'
import { Field, FieldLabel } from '@bonyad/ui/field'
import type { Meta } from '@storybook/react-vite'

import { playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Radio Group', tags: ['no-screenshot'] } satisfies Meta

export default meta

const METHODS = [
  { value: 'courier', label: 'پیک موتوری' },
  { value: 'post', label: 'پست پیشتاز' },
  { value: 'pickup', label: 'تحویل حضوری' },
]

export const Playground = playground(
  {
    disabled: toggle(false, 'غیرفعال'),
    readOnly: toggle(false, 'فقط خواندنی'),
    invalid: toggle(false, 'خطا دارد'),
  },
  ({ disabled, invalid, ...props }) => (
    <RadioGroup
      defaultValue="courier"
      aria-label="روش ارسال"
      className="w-auto"
      disabled={disabled}
      {...props}
    >
      {METHODS.map(({ value, label }) => (
        <Field
          key={value}
          orientation="horizontal"
          data-disabled={disabled || undefined}
          data-invalid={invalid || undefined}
        >
          <RadioGroupItem id={value} value={value} aria-invalid={invalid} />
          <FieldLabel htmlFor={value}>{label}</FieldLabel>
        </Field>
      ))}
    </RadioGroup>
  ),
)
