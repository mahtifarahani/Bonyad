import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { renderPersian } from '@/test/persian'

import { NumberStepper } from './number-stepper'

describe('NumberStepper', () => {
  it('increments and decrements with translated buttons and stops at min and max', async () => {
    const onValueChange = vi.fn<(value: number | null) => void>()
    renderPersian(
      <NumberStepper
        aria-label="تعداد"
        defaultValue={1}
        min={1}
        max={3}
        onValueChange={onValueChange}
      />,
    )

    const input = screen.getByRole('spinbutton', { name: 'تعداد' })
    const minus = screen.getByRole('button', { name: 'کاهش' })
    const plus = screen.getByRole('button', { name: 'افزایش' })

    expect(screen.getAllByRole('spinbutton')).toHaveLength(1)
    expect(input).toHaveProperty('value', '۱')
    expect(minus).toHaveProperty('disabled', true)
    expect(plus).toHaveProperty('disabled', false)

    await userEvent.click(plus)
    expect(input).toHaveProperty('value', '۲')
    expect(onValueChange).toHaveBeenLastCalledWith(2)
    expect(minus).toHaveProperty('disabled', false)

    await userEvent.click(plus)
    expect(input).toHaveProperty('value', '۳')
    expect(onValueChange).toHaveBeenLastCalledWith(3)
    expect(plus).toHaveProperty('disabled', true)

    await userEvent.click(minus)
    expect(input).toHaveProperty('value', '۲')
    expect(onValueChange).toHaveBeenLastCalledWith(2)
  })

  it('uses Latin digits and English button labels in LTR and supports explicit locale', async () => {
    render(
      <DirectionProvider direction="ltr">
        <NumberStepper aria-label="Quantity" defaultValue={2} min={1} max={5} />
      </DirectionProvider>,
    )

    expect(screen.getByRole('spinbutton', { name: 'Quantity' })).toHaveProperty(
      'value',
      '2',
    )
    expect(screen.getByRole('button', { name: 'Decrease' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDefined()
  })

  it('steps by custom step, accepts typed digits, and works controlled', async () => {
    function Controlled() {
      const [qty, setQty] = useState<number | null>(2)
      return (
        <NumberStepper
          id="qty"
          aria-label="تعداد"
          aria-invalid
          min={0}
          max={10}
          step={2}
          value={qty}
          onValueChange={setQty}
        />
      )
    }

    renderPersian(<Controlled />)
    const input = screen.getByRole('spinbutton', { name: 'تعداد' })
    expect(input.id).toBe('qty')
    expect(input.getAttribute('aria-invalid')).toBe('true')

    await userEvent.click(screen.getByRole('button', { name: 'افزایش' }))
    expect(input).toHaveProperty('value', '۴')

    await userEvent.clear(input)
    await userEvent.type(input, '6')
    expect(input).toHaveProperty('value', '۶')
  })

  it('disables both buttons and the input when disabled', () => {
    renderPersian(
      <NumberStepper aria-label="تعداد" defaultValue={2} disabled />,
    )
    expect(screen.getByRole('spinbutton')).toHaveProperty('disabled', true)
    expect(screen.getByRole('button', { name: 'کاهش' })).toHaveProperty(
      'disabled',
      true,
    )
    expect(screen.getByRole('button', { name: 'افزایش' })).toHaveProperty(
      'disabled',
      true,
    )
  })
})
