import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const options = { monthly: 'ماهانه', yearly: 'سالانه' }

describe('SegmentedControl', () => {
  it('reads and writes the selected value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'monthly',
      field: (f) => (
        <f.SegmentedControl label="دورهٔ پرداخت" options={options} />
      ),
    })
    expect(
      screen
        .getByRole('radio', { name: 'ماهانه' })
        .getAttribute('aria-checked'),
    ).toBe('true')
    fireEvent.click(screen.getByRole('radio', { name: 'سالانه' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('yearly'))
  })

  it('shows the required asterisk and validation error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.enum(['monthly', 'yearly'], 'دورهٔ پرداخت را انتخاب کنید'),
      field: (f) => (
        <f.SegmentedControl label="دورهٔ پرداخت" options={options} />
      ),
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('دورهٔ پرداخت را انتخاب کنید')).toBeTruthy()
  })
})
