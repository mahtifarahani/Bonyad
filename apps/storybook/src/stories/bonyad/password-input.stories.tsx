import { Field, FieldError, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import { PasswordInput } from '@bonyad/ui/password-input'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Password Input',
  component: PasswordInput,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

export const AllStates: Story = {
  render: () => (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="password">رمز عبور</FieldLabel>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          defaultValue="secret-123"
        />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="new-password">رمز عبور جدید</FieldLabel>
        <PasswordInput
          id="new-password"
          autoComplete="new-password"
          aria-invalid
          defaultValue="123"
        />
        <FieldError>رمز عبور باید دست‌کم ۸ کاراکتر باشد.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="old-password">رمز عبور قبلی</FieldLabel>
        <PasswordInput id="old-password" disabled defaultValue="secret-123" />
      </Field>
    </FieldGroup>
  ),
}
