import { NativeSelect, NativeSelectOption } from '@bonyad/ui/native-select'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, choice, playground, text } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'UI/Native Select',
  tags: ['no-screenshot'],
} satisfies Meta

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
    size: choice('default', ['sm', 'default'], 'اندازه'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <NativeSelect
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      >
        {CITIES.map(({ value, label: city }) => (
          <NativeSelectOption key={value} value={value}>
            {city}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </FormField>
  ),
)
