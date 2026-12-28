import { Field, FieldDescription, FieldLabel } from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import { Rating } from '@bonyad/ui/rating'
import { useState } from 'react'

export default function RatingBasic() {
  const [score, setScore] = useState<number | null>(4)
  const { formatNumber } = useLocale()

  return (
    <Field className="w-fit">
      <FieldLabel id="rating-basic-label">تجربهٔ تحویل سفارش</FieldLabel>
      <Rating
        aria-labelledby="rating-basic-label"
        value={score}
        onValueChange={(next) => setScore(next)}
        deselectable
      />
      <FieldDescription>
        {score == null
          ? 'هنوز امتیازی ثبت نشده است.'
          : `${formatNumber(score)} از ${formatNumber(5)} انتخاب شد.`}
      </FieldDescription>
    </Field>
  )
}
