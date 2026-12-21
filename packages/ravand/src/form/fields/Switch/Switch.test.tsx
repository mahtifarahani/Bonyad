import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderField } from '../../../test/renderField'

describe('Switch', () => {
  it('reads and writes a boolean', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: false,
      field: (f) => (
        <f.Switch label="ارسال پیامک" description="بعد از هر تغییر وضعیت" />
      ),
    })
    const toggle = screen.getByRole('switch', { name: 'ارسال پیامک' })
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(toggle)
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(true))
    expect(screen.getByText('بعد از هر تغییر وضعیت')).toBeTruthy()
  })
})
