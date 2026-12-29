import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteInput,
  AutocompleteList,
} from '@bonyad/ui/autocomplete'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Autocomplete',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

const JOBS = ['کارشناس فروش', 'سرپرست فروش', 'حسابدار', 'انباردار']

export const Playground = playground(
  {
    ...FIELD,
    label: text('عنوان شغلی', 'عنوان بالای فیلد'),
    placeholder: text('مثلاً کارشناس فروش', 'متن راهنمای داخل فیلد'),
    openOnFocus: toggle(true, 'باز شدن با فوکوس'),
    autoHighlight: toggle(false, 'انتخاب خودکار اولین پیشنهاد'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, placeholder, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <Autocomplete items={JOBS} disabled={disabled} {...props}>
        <AutocompleteInput
          id="field"
          placeholder={placeholder}
          aria-invalid={invalid}
        />
        <AutocompleteContent>
          <AutocompleteList />
        </AutocompleteContent>
      </Autocomplete>
    </FormField>
  ),
)
