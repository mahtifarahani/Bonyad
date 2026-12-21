import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const options = { post: 'پست', courier: 'پیک' }

describe('RadioGroup', () => {
  it('reads and writes the picked value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'post',
      field: (f) => <f.RadioGroup label="روش ارسال" options={options} />,
    })
    expect(
      screen.getByRole('radio', { name: 'پست' }).getAttribute('aria-checked'),
    ).toBe('true')
    fireEvent.click(screen.getByRole('radio', { name: 'پیک' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('courier'))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.enum(['post', 'courier'], 'روش ارسال را انتخاب کنید'),
      field: (f) => <f.RadioGroup label="روش ارسال" options={options} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('روش ارسال را انتخاب کنید')).toBeTruthy()
  })
})
