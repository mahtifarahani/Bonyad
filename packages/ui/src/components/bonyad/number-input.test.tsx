import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { MoneyInput } from './money-input'
import { NumberInput } from './number-input'

describe('NumberInput', () => {
  it('accepts Persian digits and reports a number', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(<NumberInput aria-label="تعداد" onValueChange={onValueChange} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'تعداد' }), '۱۲٣')
    expect(screen.getByRole('textbox')).toHaveProperty('value', '123')
    expect(onValueChange).toHaveBeenLastCalledWith(123)
  })

  it('ignores letters and reports null when emptied', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(
      <NumberInput
        aria-label="تعداد"
        defaultValue={5}
        onValueChange={onValueChange}
      />,
    )
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'abc')
    expect(input).toHaveProperty('value', '5')
    await userEvent.clear(input)
    expect(onValueChange).toHaveBeenLastCalledWith(null)
  })

  it('groups thousands and allows decimals only when asked', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(
      <NumberInput
        aria-label="وزن"
        grouping
        decimal
        onValueChange={onValueChange}
      />,
    )
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '1250000.5')
    expect(input).toHaveProperty('value', '1,250,000.5')
    expect(onValueChange).toHaveBeenLastCalledWith(1250000.5)
    expect(input).toHaveProperty('inputMode', 'decimal')
  })

  it('follows a controlled value changed from outside (e.g. a form reset)', async () => {
    function Reset() {
      const [value, setValue] = useState<number | null>(42)
      return (
        <>
          <NumberInput
            aria-label="تعداد"
            value={value}
            onValueChange={setValue}
          />
          <button type="button" onClick={() => setValue(null)}>
            پاک کردن
          </button>
        </>
      )
    }
    render(<Reset />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '0')
    expect(input).toHaveProperty('value', '420')
    await userEvent.click(screen.getByRole('button', { name: 'پاک کردن' }))
    expect(input).toHaveProperty('value', '')
  })
})

describe('MoneyInput', () => {
  it('groups by default and shows the unit', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(<MoneyInput aria-label="مبلغ" onValueChange={onValueChange} />)
    await userEvent.type(screen.getByRole('textbox', { name: 'مبلغ' }), '۲۵۰۰۰')
    expect(screen.getByRole('textbox')).toHaveProperty('value', '25,000')
    expect(onValueChange).toHaveBeenLastCalledWith(25000)
    expect(screen.getByText('تومان')).toBeTruthy()
  })
})
