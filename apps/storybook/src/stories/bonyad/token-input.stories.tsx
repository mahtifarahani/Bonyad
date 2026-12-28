import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { TokenInput } from '@bonyad/ui/token-input'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Token Input',
  component: TokenInput,
  decorators: [
    (Story) => <div className="w-full max-w-104 p-6">{Story()}</div>,
  ],
} satisfies Meta<typeof TokenInput>

export default meta
type Story = StoryObj<typeof meta>

const isWrongEmail = (email: string) => !/^[^\s@]+@[^\s@]+\.\w+$/.test(email)

function TokenInputStates() {
  const [tags, setTags] = useState(['فوری', 'مشتری ویژه'])
  return (
    <FieldGroup>
      <Field>
        <FieldLabel htmlFor="tags">برچسب‌های سفارش</FieldLabel>
        <TokenInput
          id="tags"
          value={tags}
          onValueChange={setTags}
          max={5}
          suggestions={['فوری', 'عمده', 'هدیه', 'مشتری ویژه', 'نیاز به تماس']}
        />
        <FieldDescription>
          از پیشنهادها بردارید یا برچسب تازه بنویسید.
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="keywords">کلیدواژه‌ها</FieldLabel>
        <TokenInput id="keywords" placeholder="بنویسید و اینتر یا «،» بزنید" />
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="recipients">گیرنده‌های گزارش</FieldLabel>
        <TokenInput
          id="recipients"
          dir="ltr"
          inputMode="email"
          aria-invalid
          isInvalid={isWrongEmail}
          defaultValue={['sales@example.com', 'accounting@', 'ali@example.com']}
        />
        <FieldError>یکی از ایمیل‌ها درست نیست.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="locked-tags">برچسب‌های قفل‌شده</FieldLabel>
        <TokenInput
          id="locked-tags"
          disabled
          defaultValue={['بایگانی', 'سال ۱۴۰۴']}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="read-only-tags">فقط خواندنی</FieldLabel>
        <TokenInput
          id="read-only-tags"
          readOnly
          defaultValue={['تسویه‌شده', 'ارسال پستی']}
        />
      </Field>
    </FieldGroup>
  )
}

export const AllStates: Story = { render: () => <TokenInputStates /> }

export const LongTokens: Story = {
  render: () => (
    <div className="w-56">
      <TokenInput
        aria-label="یادداشت‌ها"
        defaultValue={['تماس با انبار مرکزی پیش از ارسال مرسولهٔ دوم', 'کوتاه']}
      />
    </div>
  ),
}
