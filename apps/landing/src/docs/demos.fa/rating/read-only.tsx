import { Field, FieldLabel } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import { Rating } from '@bonyad/ui/rating'

export default function RatingReadOnly() {
  const { formatNumber } = useLocale()

  return (
    <Field className="w-fit">
      <FieldLabel id="rating-readonly-label">میانگین امتیاز</FieldLabel>
      <div className="flex items-center gap-2">
        <Rating value={4.5} readOnly />
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatNumber(4.5)} از {formatNumber(5)}
        </span>
      </div>
    </Field>
  )
}
