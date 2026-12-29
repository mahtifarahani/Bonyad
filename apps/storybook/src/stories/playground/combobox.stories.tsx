import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@bonyad/ui/combobox'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Combobox', tags: ['no-screenshot'] } satisfies Meta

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
    placeholder: text('جستجوی شهر', 'متن راهنمای داخل فیلد'),
    showClear: toggle(true, 'دکمهٔ پاک کردن'),
    showTrigger: toggle(true, 'دکمهٔ باز کردن فهرست'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Combobox items={CITIES} disabled={disabled}>
        <ComboboxInput id="field" aria-invalid={invalid} {...props} />
        <ComboboxContent>
          <ComboboxEmpty>شهری پیدا نشد.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof CITIES)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FormField>
  ),
)
