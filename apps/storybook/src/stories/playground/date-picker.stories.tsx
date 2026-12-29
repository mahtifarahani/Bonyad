import { DatePicker } from '@bonyad/ui/date-picker'
import { STORY_TODAY } from '../bonyad/fixtures'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, choice, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Date Picker',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('تاریخ تحویل', 'عنوان بالای فیلد'),
    placeholder: text('انتخاب تاریخ', 'متن وقتی تاریخی انتخاب نشده'),
    captionLayout: choice(
      'label',
      ['label', 'dropdown'],
      'ماه و سال به‌صورت متن یا انتخابی',
    ),
  },
  ({ label, description, disabled, invalid, captionLayout, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <DatePicker
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        calendarProps={{ today: STORY_TODAY, captionLayout }}
        {...props}
      />
    </FormField>
  ),
)
