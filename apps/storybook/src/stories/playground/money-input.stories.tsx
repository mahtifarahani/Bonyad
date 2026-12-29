import { MoneyInput } from '@bonyad/ui/money-input'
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
  title: 'Bonyad/Money Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('مبلغ', 'عنوان بالای فیلد'),
    currency: optional(['IRR', 'USD', 'EUR'], 'واحد پول'),
    decimal: toggle(false, 'عدد اعشاری'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <MoneyInput
        id="field"
        defaultValue={1250000}
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
