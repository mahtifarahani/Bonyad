import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('DateInput', () => {
  it('shows the ISO date in Jalali and writes the typed one as an ISO date', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '2026-01-05',
      field: (f) => <f.DateInput label="تاریخ تولد" />,
    })
    expect(screen.getByRole('group', { name: 'تاریخ تولد' })).toBeTruthy()
    const [year, month, day] = screen.getAllByRole('spinbutton')
    expect(
      [year, month, day].map((part) => part.getAttribute('aria-valuenow')),
    ).toEqual(['1404', '10', '15'])
    await userEvent.click(screen.getByText('تاریخ تولد'))
    await userEvent.keyboard('۱۴۰۵۱۰۰۶')
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('2026-12-27'))
  })

  it('stays empty until every part is filled, and shows the error', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'تاریخ تولد را بنویسید'),
      field: (f) => <f.DateInput label="تاریخ تولد" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    await userEvent.type(screen.getAllByRole('spinbutton')[0], '۱۳۷۰')
    submit()
    expect(await screen.findByText('تاریخ تولد را بنویسید')).toBeTruthy()
    expect(
      screen.getAllByRole('spinbutton')[0].getAttribute('aria-valuenow'),
    ).toBe('1370')
  })

  it('is Gregorian in an LTR panel, with the same ISO value', async () => {
    const { submit, onSubmit } = renderField({
      locale: 'en-US',
      defaultValue: '',
      field: (f) => <f.DateInput label="Date of birth" />,
    })
    await userEvent.type(screen.getAllByRole('spinbutton')[0], '12272026')
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('2026-12-27'))
  })
})
