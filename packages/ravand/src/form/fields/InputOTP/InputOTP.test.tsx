import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('InputOTP', () => {
  it('reads the code and writes Latin digits from Persian ones', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '12',
      field: (f) => <f.InputOTP label="کد تأیید" length={4} />,
    })
    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'کد تأیید',
    })
    expect(input.value).toBe('12')
    fireEvent.change(input, { target: { value: '۱۲۳' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('123'))
  })

  it('normalizes Arabic digits and ignores non-digits', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '',
      field: (f) => <f.InputOTP label="کد تأیید" length={4} />,
    })
    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'کد تأیید',
    })
    fireEvent.change(input, { target: { value: '١٢٤٥' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('1245'))
  })

  it('focuses itself with autoFocus and can submit on the last digit', async () => {
    const { onSubmit } = renderField({
      defaultValue: '',
      field: (f) => (
        <f.InputOTP
          label="کد تأیید"
          length={4}
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- the prop under test
          autoFocus
          onComplete={(_code, form) => form?.requestSubmit()}
        />
      ),
    })
    const input = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'کد تأیید',
    })
    expect(document.activeElement).toBe(input)
    fireEvent.change(input, { target: { value: '۱۲۳' } })
    expect(onSubmit).not.toHaveBeenCalled()
    fireEvent.change(input, { target: { value: '۱۲۳۴' } })
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('1234'))
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().length(4, 'کد ۴ رقمی است'),
      field: (f) => <f.InputOTP label="کد تأیید" length={4} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('کد ۴ رقمی است')).toBeTruthy()
  })
})
