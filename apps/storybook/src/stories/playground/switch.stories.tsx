import { Switch } from '@bonyad/ui/switch'
import { Field, FieldLabel } from '@bonyad/ui/field'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Switch', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    label: text('ارسال پیامک به مشتری', 'متن کنارش'),
    size: choice('default', ['sm', 'default'], 'اندازه'),
    disabled: toggle(false, 'غیرفعال'),
    readOnly: toggle(false, 'فقط خواندنی'),
    invalid: toggle(false, 'خطا دارد'),
  },
  ({ label, disabled, invalid, ...props }) => (
    <Field
      orientation="horizontal"
      className="w-auto"
      data-disabled={disabled || undefined}
      data-invalid={invalid || undefined}
    >
      <Switch
        id="field"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
      <FieldLabel htmlFor="field">{label}</FieldLabel>
    </Field>
  ),
)
