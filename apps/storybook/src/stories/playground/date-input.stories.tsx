import { DateInput } from '@bonyad/ui/date-input'
import type { Meta } from '@storybook/react-vite'

import {
  FIELD,
  FormField,
  optional,
  playground,
  text,
  toggle,
} from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Date Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('تاریخ ارسال', 'عنوان بالای فیلد'),
    min: optional(['2026-12-01'], 'کمترین مقدار'),
    max: optional(['2026-12-31'], 'بیشترین مقدار'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <DateInput
        id="field"
        defaultValue="2026-12-10"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
