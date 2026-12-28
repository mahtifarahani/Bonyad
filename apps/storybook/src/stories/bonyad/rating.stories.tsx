import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { useLocale } from '@bonyad/ui/locale'
import { Rating } from '@bonyad/ui/rating'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Rating',
  component: Rating,
  decorators: [(Story) => <div className="w-80 p-6">{Story()}</div>],
} satisfies Meta<typeof Rating>

export default meta
type Story = StoryObj<typeof meta>

function RatingStates() {
  const [score, setScore] = useState<number | null>(4)
  const [halfScore, setHalfScore] = useState<number | null>(3.5)
  const { formatNumber } = useLocale()

  return (
    <FieldGroup>
      <Field>
        <FieldLabel id="rating-quality-label">کیفیت بسته‌بندی</FieldLabel>
        <Rating
          aria-labelledby="rating-quality-label"
          value={score}
          onValueChange={(next) => setScore(next)}
          deselectable
        />
        <FieldDescription>
          امتیاز انتخاب‌شده: {score == null ? 'ثبت نشده' : formatNumber(score)}
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel id="rating-half-label">امتیاز نیم‌ستاره‌ای</FieldLabel>
        <Rating
          aria-labelledby="rating-half-label"
          step={0.5}
          size="lg"
          value={halfScore}
          onValueChange={(next) => setHalfScore(next)}
        />
      </Field>
      <Field>
        <FieldLabel id="rating-readonly-label">
          میانگین دیدگاه‌ها (فقط خواندنی)
        </FieldLabel>
        <div className="flex items-center gap-2">
          <Rating value={4.5} readOnly size="sm" />
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatNumber(4.5)} از {formatNumber(5)}
          </span>
        </div>
      </Field>
      <Field data-invalid>
        <FieldLabel id="rating-invalid-label">ارزیابی پشتیبانی</FieldLabel>
        <Rating aria-labelledby="rating-invalid-label" aria-invalid />
        <FieldError>لطفاً پیش از ارسال، امتیاز خود را ثبت کنید.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel id="rating-disabled-label">امتیاز قفل‌شده</FieldLabel>
        <Rating
          aria-labelledby="rating-disabled-label"
          defaultValue={3}
          disabled
        />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = {
  render: () => <RatingStates />,
}
