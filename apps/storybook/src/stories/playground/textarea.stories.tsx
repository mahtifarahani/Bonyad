import { Textarea } from '@bonyad/ui/textarea'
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
const meta = { title: 'UI/Textarea', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('توضیحات', 'عنوان بالای فیلد'),
    placeholder: text('توضیح سفارش را بنویسید', 'متن راهنمای داخل فیلد'),
    rows: number(3, 'تعداد سطرها', { min: 2, max: 10 }),
    autoResize: toggle(false, 'با متن بلندتر، بزرگ شود'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Textarea
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
