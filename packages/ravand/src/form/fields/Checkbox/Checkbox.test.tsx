import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('Checkbox', () => {
  it('reads and writes a boolean', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: false,
      field: (f) => <f.Checkbox label="فعال" />,
    })
    fireEvent.click(screen.getByRole('checkbox', { name: 'فعال' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(true))
  })

  it('shows the asterisk only when asked, and marks the error', async () => {
    const { submit } = renderField({
      defaultValue: false,
      schema: z.literal(true, 'قوانین را بپذیرید'),
      field: (f) => <f.Checkbox label="قوانین را می‌پذیرم" required />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    await waitFor(() =>
      expect(screen.getByRole('checkbox').getAttribute('aria-invalid')).toBe(
        'true',
      ),
    )
  })

  it('has no asterisk from a boolean schema', () => {
    renderField({
      defaultValue: false,
      schema: z.boolean(),
      field: (f) => <f.Checkbox label="فعال" />,
    })
    expect(screen.queryByText('*')).toBeNull()
  })
})
