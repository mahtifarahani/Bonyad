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

  it('keeps the order of a list with numeric ids, and one option disabled', () => {
    renderField<string | undefined>({
      defaultValue: undefined,
      field: (f) => (
        <f.RadioGroup
          label="روش ارسال"
          options={[
            { value: '10', label: 'پیک' },
            { value: '2', label: 'تحویل در مرکز', disabled: true },
            { value: '1', label: 'پست' },
          ]}
        />
      ),
    })
    const radios = screen.getAllByRole('radio')
    expect(
      radios.map((radio) => radio.getAttribute('aria-disabled') === 'true'),
    ).toEqual([false, true, false])
    expect(screen.getByRole('radio', { name: 'پیک' })).toBe(radios[0])
    expect(screen.getByRole('radio', { name: 'پست' })).toBe(radios[2])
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
