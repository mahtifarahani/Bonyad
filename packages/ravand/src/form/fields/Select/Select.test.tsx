import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const statuses = { pending: 'در انتظار', paid: 'پرداخت‌شده' }

describe('Select', () => {
  it('reads and writes the picked value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'pending',
      field: (f) => <f.Select label="وضعیت" options={statuses} />,
    })
    const trigger = screen.getByRole('combobox', { name: /وضعیت/ })
    expect(trigger.textContent).toContain('در انتظار')
    fireEvent.click(trigger)
    const option = await screen.findByRole('option', { name: 'پرداخت‌شده' })
    // Base UI's select picks on a full pointer press, not on a bare click.
    fireEvent.pointerDown(option, { pointerType: 'mouse' })
    fireEvent.mouseDown(option)
    fireEvent.pointerUp(option, { pointerType: 'mouse' })
    fireEvent.mouseUp(option)
    fireEvent.click(option)
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('paid'))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('وضعیت را انتخاب کنید'),
      field: (f) => <f.Select label="وضعیت" options={statuses} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('وضعیت را انتخاب کنید')).toBeTruthy()
  })
})
