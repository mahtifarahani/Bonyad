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
