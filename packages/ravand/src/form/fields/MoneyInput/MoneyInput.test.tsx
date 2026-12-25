import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('MoneyInput', () => {
  it('reads and writes a number; empty is undefined', async () => {
    const { submit, onSubmit } = renderField<number | undefined>({
      defaultValue: 1000,
      field: (f) => <f.MoneyInput label="مبلغ" />,
    })
    const input = screen.getByRole<HTMLInputElement>('spinbutton', {
      name: 'مبلغ',
    })
    expect(input.value).toBe('۱٬۰۰۰')
    expect(screen.getByText('تومان')).toBeTruthy()
    fireEvent.change(input, { target: { value: '25000' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(25000))
    fireEvent.change(input, { target: { value: '' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith(undefined))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<number | undefined>({
      defaultValue: undefined,
      schema: z.number('مبلغ را وارد کنید'),
      field: (f) => <f.MoneyInput label="مبلغ" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('مبلغ را وارد کنید')).toBeTruthy()
  })

  it("shows the panel's digits, and a unit of its own", () => {
    renderField<number | undefined>({
      locale: 'en-US',
      defaultValue: 1000,
      field: (f) => <f.MoneyInput label="Total" unit="USD" />,
    })
    expect(screen.getByRole<HTMLInputElement>('spinbutton').value).toBe('1,000')
    expect(screen.getByText('USD')).toBeTruthy()
  })

  it('leaves a value past `max` as typed, so the schema reports it and nothing is submitted', async () => {
    const { submit, onSubmit } = renderField<number | null | undefined>({
      defaultValue: 5,
      schema: z.number().max(10, 'حداکثر ۱۰'),
      field: (f) => <f.MoneyInput label="مقدار" max={10} />,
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
