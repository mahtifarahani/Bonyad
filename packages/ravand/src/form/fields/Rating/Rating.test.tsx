import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('Rating', () => {
  it('reads and writes a numeric score or null', async () => {
    const { submit, onSubmit } = renderField<number | null>({
      defaultValue: 2,
      field: (f) => <f.Rating label="امتیاز" />,
    })
    const radios = screen.getAllByRole('radio')
    expect(radios[1].getAttribute('aria-checked')).toBe('true')
    fireEvent.click(radios[3])
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(4))
  })

  it('shows the required asterisk and validation error when null', async () => {
    const { submit } = renderField<number | null>({
      defaultValue: null,
      schema: z.number('امتیاز را انتخاب کنید').min(1),
      field: (f) => <f.Rating label="امتیاز" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('امتیاز را انتخاب کنید')).toBeTruthy()
  })
})
