import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('NumberInput', () => {
  it('reads and writes a number, from Persian digits too; empty is undefined', async () => {
    const { submit, onSubmit } = renderField<number | undefined>({
      defaultValue: 2,
      field: (f) => <f.NumberInput label="تعداد" />,
    })
    const input = screen.getByRole<HTMLInputElement>('spinbutton', {
      name: 'تعداد',
    })
    expect(input.value).toBe('۲')
    fireEvent.change(input, { target: { value: '۱۲' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(12))
    fireEvent.change(input, { target: { value: '' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(undefined))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<number | undefined>({
      defaultValue: undefined,
      schema: z.number('تعداد را وارد کنید'),
      field: (f) => <f.NumberInput label="تعداد" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('تعداد را وارد کنید')).toBeTruthy()
  })

  it('leaves a value past `max` as typed, so the schema reports it and nothing is submitted', async () => {
    const { submit, onSubmit } = renderField<number | undefined>({
      defaultValue: 5,
      schema: z.number().max(10, 'حداکثر ۱۰'),
      field: (f) => <f.NumberInput label="مقدار" max={10} />,
    })
    const input = screen.getByRole<HTMLInputElement>('spinbutton', {
      name: 'مقدار',
    })
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '50' } })
    fireEvent.blur(input)
    submit()
    expect(await screen.findByText('حداکثر ۱۰')).toBeTruthy()
    expect(input.value).toBe('۵۰')
    expect(onSubmit).not.toHaveBeenCalled()
  })
})
