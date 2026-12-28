import { Field, FieldLabel } from '@bonyad/ui/field'
import { TokenInput } from '@bonyad/ui/token-input'

export default function TokenInputSuggestions() {
  return (
    <Field className="w-full max-w-88">
      <FieldLabel htmlFor="token-input-suggestions-tags">
        برچسب‌های سفارش
      </FieldLabel>
      <TokenInput
        id="token-input-suggestions-tags"
        max={4}
        suggestions={['فوری', 'عمده', 'هدیه', 'نیاز به تماس']}
        defaultValue={['فوری']}
      />
    </Field>
  )
}
