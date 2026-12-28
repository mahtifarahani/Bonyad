import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const field = () => screen.getByRole('textbox', { name: /گیرنده‌ها/ })
const type = (value: string) => fireEvent.change(field(), { target: { value } })

describe('TokenInput', () => {
  it('reads and writes `string[]`, with the text left in the field', async () => {
    const { submit, onSubmit } = renderField<string[]>({
      defaultValue: ['a@b.ir'],
      field: (f) => <f.TokenInput label="گیرنده‌ها" />,
    })
    expect(screen.getByText('a@b.ir', { selector: 'bdi' })).toBeTruthy()
    type('c@d.ir،')
    type('e@f.ir')
    fireEvent.blur(field())
    submit()
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(['a@b.ir', 'c@d.ir', 'e@f.ir']),
    )
  })

  it('is required when the schema needs a token, and shows the error of a wrong one', async () => {
    const { submit, onSubmit } = renderField<string[]>({
      defaultValue: [],
      schema: z.array(z.email('ایمیل درست نیست')).min(1, 'یک گیرنده بنویسید'),
      field: (f) => <f.TokenInput label="گیرنده‌ها" />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('یک گیرنده بنویسید')).toBeTruthy()
    type('sara,')
    expect(await screen.findByText('ایمیل درست نیست')).toBeTruthy()
    expect(field().getAttribute('aria-invalid')).toBe('true')
    submit()
    expect(onSubmit).not.toHaveBeenCalled()

    type('sara@example.com,')
    fireEvent.click(screen.getByRole('button', { name: 'حذف sara' }))
    await waitFor(() =>
      expect(screen.queryByText('ایمیل درست نیست')).toBeNull(),
    )
    submit()
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(['sara@example.com']),
    )
  })
})
