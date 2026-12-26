import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('TimeInput', () => {
  it('writes the typed time as HH:mm', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '',
      field: (f) => <f.TimeInput label="ساعت شروع" />,
    })
    expect(screen.getByRole('group', { name: 'ساعت شروع' })).toBeTruthy()
    await userEvent.type(screen.getAllByRole('spinbutton')[0], '۱۳۳۰')
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('13:30'))
  })

  it('never saves a half-typed time as none', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '13:30',
      schema: z.string(),
      field: (f) => <f.TimeInput label="ساعت شروع" />,
    })
    await userEvent.click(screen.getAllByRole('spinbutton')[1])
    await userEvent.keyboard('{Delete}')
    submit()
    expect(await screen.findByText('ساعت را کامل وارد کنید')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('shows the error of an empty time', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'ساعت را بنویسید'),
      field: (f) => <f.TimeInput label="ساعت شروع" />,
    })
    submit()
    expect(await screen.findByText('ساعت را بنویسید')).toBeTruthy()
  })
})
