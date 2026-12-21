import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('DatePicker', () => {
  it('shows the ISO date in Jalali and writes the picked day as an ISO date', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '2026-01-05',
      field: (f) => <f.DatePicker label="تاریخ" />,
    })
    const trigger = screen.getByRole('button', { name: /تاریخ/ })
    expect(trigger.textContent).toContain('۱۵ دی ۱۴۰۴')
    fireEvent.click(trigger)
    fireEvent.click(
      await screen.findByRole('button', { name: /۲۰-ام دی ۱۴۰۴/ }),
    )
    await waitFor(() => expect(trigger.textContent).toContain('۲۰ دی ۱۴۰۴'))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('2026-01-10'))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'تاریخ را انتخاب کنید'),
      field: (f) => <f.DatePicker label="تاریخ" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('تاریخ را انتخاب کنید')).toBeTruthy()
  })
})
