import { Input } from '@bonyad/ui/input'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  choice,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Input', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('نام و نام خانوادگی', 'عنوان بالای فیلد'),
    placeholder: text('مثلاً سارا احمدی', 'متن راهنمای داخل فیلد'),
    type: choice('text', ['text', 'email', 'tel', 'search'], 'نوع ورودی'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Input id="field" disabled={disabled} aria-invalid={invalid} {...props} />
    </FormField>
  ),
)
