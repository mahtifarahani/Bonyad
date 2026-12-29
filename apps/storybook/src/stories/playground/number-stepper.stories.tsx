import { NumberStepper } from '@bonyad/ui/number-stepper'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  number,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Number Stepper',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('تعداد بسته', 'عنوان بالای فیلد'),
    min: number(0, 'کمترین مقدار', { min: -100, max: 100 }),
    max: number(10, 'بیشترین مقدار', { min: 1, max: 100 }),
    step: number(1, 'قدم کلیدهای بالا و پایین', { min: 1, max: 100 }),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <NumberStepper
        id="field"
        defaultValue={3}
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
