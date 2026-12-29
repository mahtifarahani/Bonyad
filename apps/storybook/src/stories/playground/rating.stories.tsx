import { Rating } from '@bonyad/ui/rating'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  choice,
  number,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'Bonyad/Rating', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('کیفیت بسته‌بندی', 'عنوان بالای فیلد'),
    max: number(5, 'تعداد ستاره‌ها', { min: 3, max: 10 }),
    step: choice(1, [1, 0.5], 'ستارهٔ کامل یا نیمه'),
    size: choice('default', ['sm', 'default', 'lg'], 'اندازه'),
    deselectable: toggle(true, 'پاک شدن با کلیک دوباره'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
      group
    >
      <Rating
        aria-labelledby="label"
        defaultValue={3}
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
