import { PasswordInput } from '@bonyad/ui/password-input'
import type { Meta } from '@storybook/react-vite'

import { FIELD, FormField, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Password Input',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    ...FIELD,
    label: text('رمز عبور', 'عنوان بالای فیلد'),
    placeholder: text('', 'متن راهنمای داخل فیلد'),
    readOnly: toggle(false, 'فقط خواندنی'),
  },
  ({ label, description, disabled, invalid, ...props }) => (
    <FormField
      label={label}
      description={description}
      disabled={disabled}
      invalid={invalid}
    >
      <PasswordInput
        id="field"
        defaultValue="secret-123"
        disabled={disabled}
        aria-invalid={invalid}
        {...props}
      />
    </FormField>
  ),
)
