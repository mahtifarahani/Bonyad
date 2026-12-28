import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const jobs = ['کارشناس فروش', 'حسابدار']

describe('Autocomplete', () => {
  it('writes the picked suggestion, and any other text', async () => {
    const { submit, onSubmit } = renderField<string>({
      defaultValue: '',
      field: (f) => <f.Autocomplete label="عنوان شغلی" items={jobs} />,
    })
    const input = screen.getByRole<HTMLInputElement>('combobox', {
      name: 'عنوان شغلی',
    })
    fireEvent.change(input, { target: { value: 'حساب' } })
    fireEvent.click(await screen.findByRole('option', { name: 'حسابدار' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith('حسابدار'))
    fireEvent.change(input, { target: { value: 'مشاور' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith('مشاور'))
  })

  it('shows the required asterisk, and the error once it is left empty', async () => {
    renderField<string>({
      defaultValue: '',
      schema: z.string().min(1, 'عنوان را بنویسید'),
      field: (f) => <f.Autocomplete label="عنوان شغلی" items={jobs} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: 'ا' } })
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.blur(input)
    expect(await screen.findByText('عنوان را بنویسید')).toBeTruthy()
    expect(input.getAttribute('aria-invalid')).toBe('true')
  })
})
