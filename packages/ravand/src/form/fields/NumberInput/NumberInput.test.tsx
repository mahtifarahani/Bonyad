import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('NumberInput', () => {
  it('reads and writes a number, from Persian digits too; empty is null', async () => {
    const { submit, onSubmit } = renderField<number | null>({
      defaultValue: 2,
      field: (f) => <f.NumberInput label="تعداد" />,
    })
    const input = screen.getByRole<HTMLInputElement>('spinbutton', {
      name: 'تعداد',
    })
    expect(input.value).toBe('2')
    fireEvent.change(input, { target: { value: '۱۲' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(12))
    fireEvent.change(input, { target: { value: '' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(null))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<number | null>({
      defaultValue: null,
      schema: z.number('تعداد را وارد کنید'),
      field: (f) => <f.NumberInput label="تعداد" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('تعداد را وارد کنید')).toBeTruthy()
  })
})
