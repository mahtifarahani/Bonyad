import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { RavandProvider } from '../../../app'
import { renderField } from '../../../test/renderField'
import { Form, useAppForm } from '../..'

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

  it('never saves a half-typed date as none', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '1992-03-20',
      schema: z.string(),
      field: (f) => <f.DateInput label="تاریخ تولد" />,
    })
    const day = screen.getAllByRole('spinbutton')[2]
    await userEvent.click(day)
    await userEvent.keyboard('{Delete}')
    submit()
    expect(await screen.findByText('تاریخ را کامل وارد کنید')).toBeTruthy()
    submit()
    submit()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(onSubmit).not.toHaveBeenCalled()

    await userEvent.type(day, '۳۰')
    await waitFor(() =>
      expect(screen.queryByText('تاریخ را کامل وارد کنید')).toBeNull(),
    )
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('1992-03-20'))
  })

  it('leaves the errors of the other fields to show in the first submit', async () => {
    const schema = z.object({
      name: z.string().min(1, 'نام را بنویسید'),
      birthDate: z.string(),
    })
    function NameAndBirthday() {
      const form = useAppForm({
        defaultValues: { name: '', birthDate: '' },
        validators: { onChange: schema },
      })
      return (
        <Form form={form}>
          <form.AppField name="name">
            {(field) => <field.Input label="نام" />}
          </form.AppField>
          <form.AppField name="birthDate">
            {(field) => <field.DateInput label="تاریخ تولد" />}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }
    render(
      <RavandProvider locale="fa-IR">
        <NameAndBirthday />
      </RavandProvider>,
    )
    await userEvent.type(screen.getAllByRole('spinbutton')[0], '1370')
    expect(screen.queryByText('نام را بنویسید')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect(await screen.findByText('نام را بنویسید')).toBeTruthy()
    expect(screen.getByText('تاریخ را کامل وارد کنید')).toBeTruthy()
  })

  it('saves an optional date that is cleared whole', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '1992-03-20',
      schema: z.string(),
      field: (f) => <f.DateInput label="تاریخ تولد" />,
    })
    for (const part of screen.getAllByRole('spinbutton')) {
      await userEvent.click(part)
      await userEvent.keyboard('{Delete}')
    }
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(''))
  })

  it('stops a date outside its bounds, in the schema’s words when it has some', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '2026-12-28',
      field: (f) => <f.DateInput label="تاریخ" max="2026-12-27" />,
    })
    submit()
    expect(await screen.findByText('این تاریخ قابل انتخاب نیست')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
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
    expect(await screen.findByText('تاریخ را کامل وارد کنید')).toBeTruthy()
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
