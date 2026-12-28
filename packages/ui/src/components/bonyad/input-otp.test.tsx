import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { beforeAll, describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from '@/components/ui/input-otp'
import { toPersianDigits } from '@/lib/persian'
import { Persian } from '@/test/persian'

function SixSlots({ withSeparator = false }: { withSeparator?: boolean }) {
  if (withSeparator) {
    return (
      <>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </>
    )
  }
  return (
    <InputOTPGroup>
      <InputOTPSlot index={0} />
      <InputOTPSlot index={1} />
      <InputOTPSlot index={2} />
      <InputOTPSlot index={3} />
      <InputOTPSlot index={4} />
      <InputOTPSlot index={5} />
    </InputOTPGroup>
  )
}

function slotTexts(container: HTMLElement) {
  return [...container.querySelectorAll('[data-slot="otp-input-slot"]')].map(
    (el) => el.textContent,
  )
}

describe('InputOTP (patched)', () => {
  beforeAll(() => {
    document.elementFromPoint ??= () => null
  })
  it('exports pattern constants from @bonyad/ui/input-otp', () => {
    expect(REGEXP_ONLY_DIGITS.test('123')).toBe(true)
    expect(REGEXP_ONLY_CHARS.test('a1')).toBe(false)
    expect(REGEXP_ONLY_DIGITS_AND_CHARS.test('a1')).toBe(true)
  })

  it('keeps LTR direction on the container and input in RTL', () => {
    const { container } = render(
      <Persian>
        <InputOTP maxLength={6} aria-label="کد">
          <SixSlots withSeparator />
        </InputOTP>
      </Persian>,
    )
    const root = container.querySelector('[data-slot="otp-input"]')
    expect(root?.getAttribute('dir')).toBe('ltr')
    expect(root?.contains(screen.getByRole('textbox', { name: 'کد' }))).toBe(
      true,
    )
    expect(root?.className).toContain('rtl:justify-end')
  })

  it('accepts Persian and Arabic digits with REGEXP_ONLY_DIGITS and submits Latin digits', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn<(value: string) => void>()
    const onComplete = vi.fn<(value: string) => void>()
    let submitted: FormDataEntryValue | null = null

    const { container } = render(
      <Persian>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            submitted = new FormData(event.currentTarget).get('code')
          }}
        >
          <InputOTP
            name="code"
            aria-label="کد"
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            onValueChange={onChange}
            onValueCommit={onComplete}
          >
            <SixSlots />
          </InputOTP>
          <button type="submit">ارسال</button>
        </form>
      </Persian>,
    )

    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'کد' })
    await user.click(input)
    await user.keyboard('۱۲۳٤٥٦')

    expect(input.value).toBe('123456')
    expect(onChange).toHaveBeenLastCalledWith('123456', expect.anything())
    expect(onComplete).toHaveBeenCalledWith('123456', expect.anything())
    expect(slotTexts(container)).toEqual(['۱', '۲', '۳', '۴', '۵', '۶'])

    await user.click(screen.getByRole('button', { name: 'ارسال' }))
    expect(submitted).toBe('123456')
  })

  it('shows Latin digits in slots when inside LTR', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <DirectionProvider direction="ltr">
        <InputOTP maxLength={6} aria-label="Code" pattern={REGEXP_ONLY_DIGITS}>
          <SixSlots />
        </InputOTP>
      </DirectionProvider>,
    )

    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'Code',
    })
    await user.click(input)
    await user.keyboard('۱۲۳٤٥٦')

    expect(input.value).toBe('123456')
    expect(slotTexts(container)).toEqual(['1', '2', '3', '4', '5', '6'])
  })

  it('pastes Persian and Arabic digits with REGEXP_ONLY_DIGITS', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn<(value: string) => void>()

    render(
      <Persian>
        <InputOTP
          maxLength={6}
          aria-label="کد"
          pattern={REGEXP_ONLY_DIGITS}
          onValueCommit={onComplete}
        >
          <SixSlots />
        </InputOTP>
      </Persian>,
    )

    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'کد' })
    await user.click(input)
    await user.paste('۱۲۳٤٥٦')

    expect(input.value).toBe('123456')
    expect(onComplete).toHaveBeenCalledWith('123456', expect.anything())
  })

  it('handles controlled values, including replacing while full and Persian-formatted controlled values', async () => {
    const user = userEvent.setup()
    function Controlled({ formatPersian }: { formatPersian?: boolean }) {
      const [value, setValue] = React.useState('123456')
      return (
        <Persian>
          <InputOTP
            maxLength={6}
            aria-label="کد"
            pattern={REGEXP_ONLY_DIGITS}
            value={formatPersian ? toPersianDigits(value) : value}
            onValueChange={setValue}
          >
            <SixSlots />
          </InputOTP>
          <output data-testid="state">{value}</output>
        </Persian>
      )
    }

    const { unmount } = render(<Controlled />)
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'کد' })
    expect(input.value).toBe('123456')

    // Select all while full and type a Persian digit
    input.focus()
    input.setSelectionRange(0, 6)
    await user.keyboard('۹')
    expect(screen.getByTestId('state').textContent).toBe('9')
    expect(input.value).toBe('9')

    // Fill again then select all and paste Persian digits
    await user.keyboard('۸۷۶۵۴')
    expect(screen.getByTestId('state').textContent).toBe('987654')

    input.setSelectionRange(0, 6)
    await user.paste('۶۵۴۳۲۱')
    expect(screen.getByTestId('state').textContent).toBe('654321')
    expect(input.value).toBe('654321')
    unmount()

    // Controlled with consumer passing toPersianDigits(value)
    render(<Controlled formatPersian />)
    const input2 = screen.getByRole<HTMLInputElement>('textbox', { name: 'کد' })
    expect(input2.value).toBe('123456')
    input2.focus()
    input2.setSelectionRange(0, 6)
    await user.keyboard('۱۲')
    expect(screen.getByTestId('state').textContent).toBe('12')
    expect(input2.value).toBe('12')
  })

  it('preserves letters in alphanumeric and chars-only codes while rejecting digits in chars-only', async () => {
    const user = userEvent.setup()
    const onAlpha = vi.fn<(value: string) => void>()
    const onChars = vi.fn<(value: string) => void>()

    const { container } = render(
      <Persian>
        <InputOTP
          maxLength={4}
          aria-label="حرف و عدد"
          pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
          onValueChange={onAlpha}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
        <InputOTP
          maxLength={4}
          aria-label="فقط حرف"
          pattern={REGEXP_ONLY_CHARS}
          onValueChange={onChars}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
          </InputOTPGroup>
        </InputOTP>
      </Persian>,
    )

    const alpha = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'حرف و عدد',
    })
    await user.click(alpha)
    await user.keyboard('A۱b۲')
    expect(alpha.value).toBe('A1b2')
    expect(onAlpha).toHaveBeenLastCalledWith('A1b2', expect.anything())
    expect(slotTexts(container).slice(0, 4)).toEqual(['A', '۱', 'b', '۲'])

    const chars = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'فقط حرف',
    })
    await user.click(chars)
    await user.keyboard('۱')
    expect(chars.value).toBe('')
    expect(onChars).not.toHaveBeenCalled()
    await user.keyboard('AbCd')
    expect(chars.value).toBe('AbCd')
    expect(onChars).toHaveBeenLastCalledWith('AbCd', expect.anything())
  })
})
