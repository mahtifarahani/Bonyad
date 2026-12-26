import { Field, FieldLabel } from '@bonyad/ui/field'
import { Rating } from '@bonyad/ui/rating'

export default function RatingReadOnly() {
  return (
    <Field className="w-fit">
      <FieldLabel id="rating-readonly-label">Average score</FieldLabel>
      <div className="flex items-center gap-2">
        <Rating value={4.5} readOnly />
        <span className="text-sm text-muted-foreground tabular-nums">
          4.5 / 5
        </span>
      </div>
    </Field>
  )
}
