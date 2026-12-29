import { Checkbox } from '@bonyad/ui/checkbox'
import { Field, FieldLabel } from '@bonyad/ui/field'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Checkbox', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    label: text('شرایط را می‌پذیرم', 'متن کنارش'),
    state: choice(
      'unchecked',
      ['unchecked', 'checked', 'indeterminate'],
      'حالت شروع',
    ),
    disabled: toggle(false, 'غیرفعال'),
    readOnly: toggle(false, 'فقط خواندنی'),
    invalid: toggle(false, 'خطا دارد'),
  },
  ({ label, disabled, invalid, state, ...props }) => (
    <Field
      orientation="horizontal"
      className="w-auto"
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      <Checkbox
        key={state}
        defaultChecked={
          state === 'indeterminate' ? 'indeterminate' : state === 'checked'
        }
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
      <FieldLabel htmlFor="field">{label}</FieldLabel>
    </Field>
  ),
)
