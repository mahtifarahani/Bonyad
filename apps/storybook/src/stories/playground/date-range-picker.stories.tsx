import { DateRangePicker } from '@bonyad/ui/date-range-picker'
import { STORY_TODAY } from '../bonyad/fixtures'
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
  title: 'Bonyad/Date Range Picker',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('بازهٔ گزارش', 'عنوان بالای فیلد'),
    placeholder: text('انتخاب بازه', 'متن وقتی بازه‌ای انتخاب نشده'),
    numberOfMonths: number(2, 'تعداد ماه‌ها', { min: 1, max: 3 }),
    clearable: toggle(true, 'دکمهٔ پاک کردن'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <DateRangePicker
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        calendarProps={{ today: STORY_TODAY }}
        {...props}
      />
    </FormField>
  ),
)
