import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('Input', () => {
  it('reads and writes a string', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: 'الف',
      field: (f) => <f.Input label="نام" />,
    })
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'نام' })
    expect(input.value).toBe('الف')
    fireEvent.change(input, { target: { value: 'ب' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('ب'))
  })

  it('shows the required asterisk and the error, with shadcn Field markup', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'نام را وارد کنید'),
      field: (f) => <f.Input label="نام" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    const input = screen.getByRole('textbox', { name: 'نام' })
    submit()
    expect(await screen.findByText('نام را وارد کنید')).toBeTruthy()
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(
      input.closest('[data-slot="field"]')?.getAttribute('data-invalid'),
    ).toBe('true')
  })

  it('has no asterisk for an optional value, and passes Input props through', () => {
    renderField({
      defaultValue: '',
      schema: z.string().optional(),
      field: (f) => <f.Input label="کد" dir="ltr" placeholder="ORD-1234" />,
    })
    expect(screen.queryByText('*')).toBeNull()
    const input = screen.getByRole('textbox', { name: 'کد' })
    expect(input.getAttribute('dir')).toBe('ltr')
    expect(input.getAttribute('placeholder')).toBe('ORD-1234')
  })
})
