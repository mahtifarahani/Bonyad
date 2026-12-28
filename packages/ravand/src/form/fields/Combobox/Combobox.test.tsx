import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import * as z from 'zod'

import { renderField } from '../../../test/renderField'

const cities = { teh: 'تهران', shz: 'شیراز', isf: 'اصفهان' }

describe('Combobox', () => {
  it('reads and writes one value', async () => {
    const { submit, onSubmit } = renderField<string | undefined>({
      defaultValue: 'teh',
      field: (f) => <f.Combobox label="شهر" options={cities} />,
    })
    const input = screen.getByRole<HTMLInputElement>('combobox', {
      name: /شهر/,
    })
    expect(input.value).toBe('تهران')
    fireEvent.change(input, { target: { value: 'شیر' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.click(await screen.findByRole('option', { name: 'شیراز' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('shz'))
  })

  it('reads and writes several values with `multiple`', async () => {
    const { submit, onSubmit } = renderField<string[]>({
      defaultValue: ['teh'],
      field: (f) => <f.Combobox label="شهرها" options={cities} multiple />,
    })
    expect(screen.getByText('تهران')).toBeTruthy()
    const input = screen.getByRole('combobox', { name: /شهرها/ })
    fireEvent.change(input, { target: { value: 'اصف' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.click(await screen.findByRole('option', { name: 'اصفهان' }))
    submit()
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(['teh', 'isf']))
  })

  it('keeps the order of a list with numeric ids, and one option disabled', async () => {
    renderField<string | undefined>({
      defaultValue: '10',
      field: (f) => (
        <f.Combobox
          label="شهر"
          options={[
            { value: '10', label: 'یزد' },
            { value: '2', label: 'اراک', disabled: true },
            { value: '1', label: 'تهران' },
          ]}
        />
      ),
    })
    const input = screen.getByRole<HTMLInputElement>('combobox', {
      name: /شهر/,
    })
    expect(input.value).toBe('یزد')
    fireEvent.click(screen.getByRole('button', { name: 'نمایش گزینه‌ها' }))
    const options = await screen.findAllByRole('option')
    expect(options.map((option) => option.textContent)).toEqual([
      'یزد',
      'اراک',
      'تهران',
    ])
    expect(options[1].getAttribute('aria-disabled')).toBe('true')
  })

  it('shows the required asterisk and the error', async () => {
    const { submit } = renderField<string | undefined>({
      defaultValue: undefined,
      schema: z.string('شهر را انتخاب کنید'),
      field: (f) => <f.Combobox label="شهر" options={cities} />,
    })
    expect(screen.getByText('*')).toBeTruthy()
    submit()
    expect(await screen.findByText('شهر را انتخاب کنید')).toBeTruthy()
  })

  it('is not required when several values may stay empty', () => {
    renderField<string[]>({
      defaultValue: [],
      schema: z.array(z.string()),
      field: (f) => <f.Combobox label="شهرها" options={cities} multiple />,
    })
    expect(screen.queryByText('*')).toBeNull()
  })

  it('names its open button', () => {
    renderField<string | undefined>({
      locale: 'en-US',
      defaultValue: undefined,
      field: (f) => <f.Combobox label="City" options={cities} />,
    })
    expect(screen.getByRole('button', { name: 'Show options' })).toBeTruthy()
  })

  it('shows no raw value while its options load, and keeps it', async () => {
    const one = renderField<string | undefined>({
      defaultValue: 'sup-3',
      field: (f) => <f.Combobox label="تأمین‌کننده" options={[]} />,
    })
    const input = screen.getByRole<HTMLInputElement>('combobox')
    expect(input.value).toBe('')
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'Backspace' })
    fireEvent.blur(input)
    one.submit()
    await waitFor(() => expect(one.onSubmit).toHaveBeenCalledWith('sup-3'))
    one.unmount()

    const many = renderField<string[]>({
      defaultValue: ['sup-3'],
      field: (f) => <f.Combobox label="تأمین‌کننده" options={[]} multiple />,
    })
    expect(screen.queryByText('sup-3')).toBeNull()
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace' })
    many.submit()
    await waitFor(() => expect(many.onSubmit).toHaveBeenCalledWith(['sup-3']))
  })
})
