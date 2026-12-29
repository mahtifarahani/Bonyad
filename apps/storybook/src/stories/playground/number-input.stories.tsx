import { NumberInput } from '@bonyad/ui/number-input'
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
  title: 'Bonyad/Number Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('تعداد', 'عنوان بالای فیلد'),
    min: number(0, 'کمترین مقدار', { min: -100, max: 100 }),
    max: number(1000000, 'بیشترین مقدار', { min: 1, max: 1000000 }),
    step: number(1, 'قدم کلیدهای بالا و پایین', { min: 1, max: 100 }),
    grouping: toggle(true, 'جداکنندهٔ هزارگان'),
    decimal: toggle(false, 'عدد اعشاری'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <NumberInput
        id="field"
        defaultValue={1250}
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
