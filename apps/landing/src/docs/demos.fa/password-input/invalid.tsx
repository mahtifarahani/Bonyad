import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { PasswordInput } from '@bonyad/ui/password-input'

export default function PasswordInputInvalid() {
  return (
    <Field data-invalid className="w-full max-w-sm">
      <FieldLabel htmlFor="password-input-invalid-new">
        رمز عبور جدید
      </FieldLabel>
      <PasswordInput
        id="password-input-invalid-new"
        autoComplete="new-password"
        aria-invalid
        defaultValue="abc"
      />
      <FieldError>رمز عبور باید دست‌کم ۸ کاراکتر باشد.</FieldError>
    </Field>
  )
}
