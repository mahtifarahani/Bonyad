import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { PasswordInput } from '@bonyad/ui/password-input'

export default function PasswordInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="password-input-invalid-new">New password</FieldLabel>
      <PasswordInput
        id="password-input-invalid-new"
        autoComplete="new-password"
        aria-invalid
        defaultValue="abc"
      />
      <FieldError>The password must be at least 8 characters.</FieldError>
    </Field>
  )
}
