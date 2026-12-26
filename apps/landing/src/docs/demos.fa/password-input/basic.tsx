import { Field, FieldLabel } from '@bonyad/ui/field'
import { PasswordInput } from '@bonyad/ui/password-input'

export default function PasswordInputBasic() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="password-input-basic-current">رمز عبور</FieldLabel>
      <PasswordInput
        id="password-input-basic-current"
        autoComplete="current-password"
        defaultValue="bonyad-pass"
      />
    </Field>
  )
}
