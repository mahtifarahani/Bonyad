import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('ColorPicker', () => {
  it('is labelled and writes a hex string', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '#0ea5e9',
      field: (f) => <f.ColorPicker label="رنگ برچسب" />,
    })
    expect(screen.getByRole('group', { name: 'رنگ برچسب' })).toBeTruthy()
    const code = screen.getByRole<HTMLInputElement>('textbox')
    expect(code.value).toBe('#0ea5e9')
    await userEvent.clear(code)
    await userEvent.type(code, '#ef4444')
    await userEvent.tab()
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('#ef4444'))
  })

  it('shows the error until a color is picked, black too', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'یک رنگ انتخاب کنید'),
      field: (f) => <f.ColorPicker label="رنگ برچسب" />,
    })
    submit()
    expect(await screen.findByText('یک رنگ انتخاب کنید')).toBeTruthy()
    const code = screen.getByRole<HTMLInputElement>('textbox')
    await userEvent.clear(code)
    await userEvent.type(code, '#000000{Enter}')
    await waitFor(() =>
      expect(screen.queryByText('یک رنگ انتخاب کنید')).toBeNull(),
    )
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('#000000'))
  })
})
