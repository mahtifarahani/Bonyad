import type { DateRangeValue } from '@bonyad/ui/date-range-picker'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('DateRangePicker', () => {
  it('shows the range in Jalali and writes { from, to } as ISO dates', async () => {
    const { submit, onSubmit } = renderField<DateRangeValue | undefined>({
      defaultValue: { from: '2026-01-05' },
      field: (f) => <f.DateRangePicker label="بازه" />,
    })
    const trigger = screen.getByRole('button', { name: /بازه/ })
    expect(trigger.textContent).toContain('۱۵ دی ۱۴۰۴')
    fireEvent.click(trigger)
    const [month] = await screen.findAllByRole('grid')
    fireEvent.click(
      within(month).getByRole('button', { name: /۲۲-ام دی ۱۴۰۴/ }),
    )
    await waitFor(() =>
      expect(trigger.textContent).toContain('۱۵ دی ۱۴۰۴ تا ۲۲ دی ۱۴۰۴'),
    )
    submit()
    await waitFor(() =>
      expect(onSubmit).toHaveBeenLastCalledWith({
        from: '2026-01-05',
        to: '2026-01-12',
      }),
    )
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<DateRangeValue | undefined>({
      defaultValue: undefined,
      schema: z.object(
        { from: z.string(), to: z.string() },
        'بازه را انتخاب کنید',
      ),
      field: (f) => <f.DateRangePicker label="بازه" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('بازه را انتخاب کنید')).toBeTruthy()
  })

  it('is Gregorian in an LTR panel', () => {
    renderField({
      locale: 'en-US',
      defaultValue: { from: '2026-01-05', to: '2026-01-10' },
      field: (f) => <f.DateRangePicker label="Period" />,
    })
    expect(screen.getByRole('button', { name: /Period/ }).textContent).toBe(
      'Jan 5, 2026 – Jan 10, 2026',
    )
  })
})
