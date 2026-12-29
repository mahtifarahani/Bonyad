import { InputOTP, InputOTPGroup, InputOTPSlot } from '@bonyad/ui/input-otp'
import type { Meta } from '@storybook/react-vite'

import { number, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Input OTP', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    maxLength: number(5, 'تعداد رقم‌ها', { min: 4, max: 8 }),
    disabled: toggle(false, 'غیرفعال'),
    invalid: toggle(false, 'کد اشتباه است'),
  },
  ({ invalid, ...props }) => (
    <InputOTP key={props.maxLength} aria-label="کد تأیید" {...props}>
      <InputOTPGroup>
        {Array.from({ length: props.maxLength }, (_, index) => (
          <InputOTPSlot key={index} index={index} aria-invalid={invalid} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  ),
)
