import { TokenInput } from '@bonyad/ui/token-input'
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
  title: 'Bonyad/Token Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

const TAGS = ['فوری', 'عمده', 'شکستنی', 'سنگین']

export const Playground = playground(
  {
    ...FIELD,
    label: text('برچسب‌ها', 'عنوان بالای فیلد'),
    placeholder: text('بنویسید و Enter بزنید', 'متن راهنمای داخل فیلد'),
    max: number(5, 'بیشترین تعداد', { min: 2, max: 10 }),
    suggestions: toggle(true, 'پیشنهاد هنگام نوشتن'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, suggestions, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <TokenInput
        id="field"
        suggestions={suggestions ? TAGS : undefined}
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
