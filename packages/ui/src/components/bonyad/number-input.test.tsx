import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import { MoneyInput } from './money-input'
import { NumberInput } from './number-input'

describe('NumberInput', () => {
  it('accepts Persian digits and reports a number', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(<NumberInput aria-label="تعداد" onValueChange={onValueChange} />)
    await userEvent.type(
      screen.getByRole('spinbutton', { name: 'تعداد' }),
      '۱۲٣',
    )
    expect(screen.getByRole('spinbutton')).toHaveProperty('value', '123')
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
    const input = screen.getByRole('spinbutton')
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
    const input = screen.getByRole('spinbutton')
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
    const input = screen.getByRole('spinbutton')
    await userEvent.type(input, '0')
    expect(input).toHaveProperty('value', '420')
    await userEvent.click(screen.getByRole('button', { name: 'پاک کردن' }))
    expect(input).toHaveProperty('value', '')
  })

  it('steps with the arrow keys and clamps to min and max on blur', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(
      <NumberInput
        aria-label="تعداد"
        min={1}
        max={10}
        defaultValue={9}
        onValueChange={onValueChange}
      />,
    )
    const input = screen.getByRole('spinbutton')
    expect(input).toHaveProperty('ariaValueMax', '10')
    await userEvent.click(input)
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    expect(onValueChange).toHaveBeenLastCalledWith(10)
    await userEvent.clear(input)
    await userEvent.type(input, '50')
    await userEvent.tab()
    expect(input).toHaveProperty('value', '10')
    expect(onValueChange).toHaveBeenLastCalledWith(10)
  })

  it('shows Persian digits and separators with locale fa-IR', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(
      <NumberInput
        aria-label="موجودی"
        locale="fa-IR"
        grouping
        onValueChange={onValueChange}
      />,
    )
    const input = screen.getByRole('spinbutton')
    await userEvent.type(input, '1250000')
    expect(input).toHaveProperty('value', '۱٬۲۵۰٬۰۰۰')
    expect(onValueChange).toHaveBeenLastCalledWith(1250000)
  })

  it('keeps its own id, aria-invalid and onBlur', async () => {
    const onBlur = vi.fn<() => void>()
    render(
      <NumberInput id="qty" aria-label="تعداد" aria-invalid onBlur={onBlur} />,
    )
    const input = screen.getByRole('spinbutton')
    expect(input.id).toBe('qty')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    await userEvent.click(input)
    await userEvent.tab()
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('allows typing negative numbers and pasting Persian negative numbers when min is omitted', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    render(<NumberInput aria-label="تغییر" onValueChange={onValueChange} />)
    const input = screen.getByRole('spinbutton', { name: 'تغییر' })

    await userEvent.type(input, '-50')
    expect(input).toHaveProperty('value', '-50')
    expect(onValueChange).toHaveBeenLastCalledWith(-50)

    await userEvent.clear(input)
    await userEvent.click(input)
    await userEvent.paste('-۵۰')
    expect(input).toHaveProperty('value', '-50')
    expect(onValueChange).toHaveBeenLastCalledWith(-50)
  })

  it('rejects negative numbers when min >= 0 or allowNegative is false', async () => {
    const onMinZero = vi.fn<(value: number | null) => void>()
    const onDisallow = vi.fn<(value: number | null) => void>()
    render(
      <>
        <NumberInput aria-label="حداقل صفر" min={0} onValueChange={onMinZero} />
        <NumberInput
          aria-label="بدون منفی"
          allowNegative={false}
          onValueChange={onDisallow}
        />
      </>,
    )

    const minZeroInput = screen.getByRole('spinbutton', { name: 'حداقل صفر' })
    await userEvent.type(minZeroInput, '-25')
    expect(minZeroInput).toHaveProperty('value', '25')
    expect(onMinZero).toHaveBeenLastCalledWith(25)

    const disallowInput = screen.getByRole('spinbutton', { name: 'بدون منفی' })
    await userEvent.type(disallowInput, '-25')
    expect(disallowInput).toHaveProperty('value', '25')
    expect(onDisallow).toHaveBeenLastCalledWith(25)
  })
})

describe('MoneyInput', () => {
  it('groups by default and shows the unit', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    renderPersian(
      <MoneyInput aria-label="مبلغ" onValueChange={onValueChange} />,
    )
    await userEvent.type(
      screen.getByRole('spinbutton', { name: 'مبلغ' }),
      '۲۵۰۰۰',
    )
    expect(screen.getByRole('spinbutton')).toHaveProperty('value', '۲۵٬۰۰۰')
    expect(onValueChange).toHaveBeenLastCalledWith(25000)
    expect(screen.getByText('تومان')).toBeTruthy()
  })

  it('marks its InputGroup as disabled when disabled so the unit addon dims', () => {
    const { container } = renderPersian(
      <MoneyInput aria-label="مبلغ" defaultValue={300000} disabled />,
    )
    expect(
      container
        .querySelector('[data-slot="money-input"]')
        ?.getAttribute('data-disabled'),
    ).toBe('true')
  })

  it('places leading currency symbols at inline-start (USD in en-US) and trailing units at inline-end (toman in fa-IR)', () => {
    const { container: usd } = render(
      <MoneyInput aria-label="Salary" currency="USD" defaultValue={120000} />,
    )
    const usdAddon = usd.querySelector('[data-slot="input-group-addon"]')
    expect(usdAddon?.textContent).toBe('$')
    expect(usdAddon?.getAttribute('data-align')).toBe('inline-start')

    const { container: toman } = renderPersian(
      <MoneyInput aria-label="مبلغ" defaultValue={120000} />,
    )
    const tomanAddon = toman.querySelector('[data-slot="input-group-addon"]')
    expect(tomanAddon?.textContent).toBe('تومان')
    expect(tomanAddon?.getAttribute('data-align')).toBe('inline-end')
  })

  it('supports allowNegative to enable or disable negative amounts', async () => {
    const onAllowed = vi.fn<(value: number | null) => void>()
    const onBlocked = vi.fn<(value: number | null) => void>()
    render(
      <>
        <MoneyInput
          aria-label="Adjustment"
          currency="USD"
          allowNegative
          onValueChange={onAllowed}
        />
        <MoneyInput
          aria-label="Price"
          currency="USD"
          allowNegative={false}
          onValueChange={onBlocked}
        />
      </>,
    )

    const adjustment = screen.getByRole('spinbutton', { name: 'Adjustment' })
    await userEvent.type(adjustment, '-50')
    expect(adjustment).toHaveProperty('value', '-50')
    expect(onAllowed).toHaveBeenLastCalledWith(-50)

    const price = screen.getByRole('spinbutton', { name: 'Price' })
    await userEvent.type(price, '-50')
    expect(price).toHaveProperty('value', '50')
    expect(onBlocked).toHaveBeenLastCalledWith(50)
  })

  it('uses an explicit locale prop for currency unit placement and digits inside a Persian LocaleProvider', () => {
    const { container } = renderPersian(
      <MoneyInput
        aria-label="USD amount"
        locale="en-US"
        currency="USD"
        defaultValue={1250}
      />,
    )
    const addon = container.querySelector('[data-slot="input-group-addon"]')
    expect(addon?.textContent).toBe('$')
    expect(addon?.getAttribute('data-align')).toBe('inline-start')
    expect(
      screen.getByRole('spinbutton', { name: 'USD amount' }),
    ).toHaveProperty('value', '1,250')
  })
})
