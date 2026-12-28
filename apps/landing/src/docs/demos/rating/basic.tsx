import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { Rating } from '@bonyad/ui/rating'
import { useState } from 'react'

export default function RatingBasic() {
  const [score, setScore] = useState<number | null>(4)

  return (
    <Field className="w-fit">
      <FieldLabel id="rating-basic-label">Delivery experience</FieldLabel>
      <Rating
        aria-labelledby="rating-basic-label"
        value={score}
        onValueChange={(next) => setScore(next)}
        deselectable
      />
      <FieldDescription>
        {score == null ? 'Not rated yet.' : `Selected ${score} of 5.`}
      </FieldDescription>
    </Field>
  )
}
