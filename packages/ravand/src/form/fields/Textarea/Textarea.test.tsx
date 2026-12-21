import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

describe('Textarea', () => {
  it('reads and writes a string', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: 'الف',
      field: (f) => <f.Textarea label="توضیحات" />,
    })
    const input = screen.getByRole<HTMLTextAreaElement>('textbox', {
      name: 'توضیحات',
    })
    expect(input.value).toBe('الف')
    fireEvent.change(input, { target: { value: 'ب' } })
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('ب'))
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField({
      defaultValue: '',
      schema: z.string().min(1, 'توضیحات را وارد کنید'),
      field: (f) => <f.Textarea label="توضیحات" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('توضیحات را وارد کنید')).toBeTruthy()
  })
})
