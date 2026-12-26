import { useState } from 'react'
import { Field, FieldError, FieldLabel } from '@bonyad/ui/field'
import { TokenInput } from '@bonyad/ui/token-input'

const isWrongEmail = (email: string) => !/^[^\s@]+@[^\s@]+\.\w+$/.test(email)

export default function TokenInputInvalid() {
  const [emails, setEmails] = useState(['sales@example.com', 'accounting@'])
  const invalid = emails.some(isWrongEmail)

  return (
    <Field data-invalid={invalid || undefined} className="w-full max-w-88">
      <FieldLabel htmlFor="token-input-invalid-emails">
        گیرنده‌های گزارش
      </FieldLabel>
      <TokenInput
        id="token-input-invalid-emails"
        dir="ltr"
        inputMode="email"
        aria-invalid={invalid || undefined}
        isInvalid={isWrongEmail}
        value={emails}
        onValueChange={setEmails}
      />
      {invalid && <FieldError>یکی از ایمیل‌ها درست نیست.</FieldError>}
    </Field>
  )
}
