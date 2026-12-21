import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const input = () => screen.getByLabelText<HTMLInputElement>('رمز عبور')

describe('PasswordInput', () => {
  it('reads and writes a string, hidden by default', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: 'old',
      field: (f) => <f.PasswordInput label="رمز عبور" />,
    })
    expect(input().value).toBe('old')
    expect(input().type).toBe('password')
    fireEvent.change(input(), { target: { value: 'secret1' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('secret1'))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(6, 'حداقل ۶ حرف'),
      field: (f) => <f.PasswordInput label="رمز عبور" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('حداقل ۶ حرف')).toBeTruthy()
  })
})
