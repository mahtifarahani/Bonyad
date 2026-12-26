import { useState } from 'react'
import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { TokenInput } from '@bonyad/ui/token-input'

export default function TokenInputBasic() {
  const [keywords, setKeywords] = useState(['leather', 'handmade'])

  return (
    <Field className="w-full max-w-88">
      <FieldLabel htmlFor="token-input-basic-keywords">Keywords</FieldLabel>
      <TokenInput
        id="token-input-basic-keywords"
        value={keywords}
        onValueChange={setKeywords}
      />
      <FieldDescription>
        Press Enter or a comma after each one, or paste a list.
      </FieldDescription>
    </Field>
  )
}
