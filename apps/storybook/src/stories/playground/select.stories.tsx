import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@bonyad/ui/select'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, choice, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Select', tags: ['no-screenshot'] } satisfies Meta

export default meta

const CITIES = [
  { value: 'tehran', label: 'تهران' },
  { value: 'isfahan', label: 'اصفهان' },
  { value: 'shiraz', label: 'شیراز' },
  { value: 'tabriz', label: 'تبریز' },
]

export const Playground = playground(
  {
    ...FIELD,
    label: text('شهر', 'عنوان بالای فیلد'),
    placeholder: text('انتخاب کنید', 'متن وقتی چیزی انتخاب نشده'),
    size: choice('default', ['sm', 'default'], 'اندازه'),
  },
  ({ label, description, disabled, invalid, size, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Select items={CITIES} disabled={disabled}>
        <SelectTrigger id="field" size={size} aria-invalid={invalid}>
          <SelectValue {...props} />
        </SelectTrigger>
        <SelectContent>
          {CITIES.map(({ value, label: city }) => (
            <SelectItem key={value} value={value}>
              {city}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  ),
)
