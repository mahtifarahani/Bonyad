import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { TokenInput } from '@bonyad/ui/token-input'

export default function TokenInputBasic() {
  const [keywords, setKeywords] = useState(['چرم', 'دست‌دوز'])

  return (
    <Field className="w-full max-w-88">
      <FieldLabel htmlFor="token-input-basic-keywords">کلیدواژه‌ها</FieldLabel>
      <TokenInput
        id="token-input-basic-keywords"
        value={keywords}
        onValueChange={setKeywords}
      />
      <FieldDescription>
        پس از هر کدام اینتر یا «،» بزنید، یا یک فهرست بچسبانید.
      </FieldDescription>
    </Field>
  )
}
