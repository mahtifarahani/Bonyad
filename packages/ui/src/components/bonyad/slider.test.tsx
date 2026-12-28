import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Slider } from '@/components/ui/slider'

const rangeInputs = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll<HTMLInputElement>('input[type="range"]'),
  )

describe('Slider (patched)', () => {
  it('forwards aria-label to a single thumb input', () => {
    const { container } = render(
      <Slider defaultValue={[50]} aria-label="حجم صدا" />,
    )
    const inputs = rangeInputs(container)
    expect(inputs).toHaveLength(1)
    expect(inputs[0]!.getAttribute('aria-label')).toBe('حجم صدا')
  })

  it('forwards aria-label to every thumb of a range slider', () => {
    const { container } = render(
      <Slider defaultValue={[20, 80]} aria-label="بازه قیمت" />,
    )
    const inputs = rangeInputs(container)
    expect(inputs).toHaveLength(2)
    expect(inputs.map((el) => el.getAttribute('aria-label'))).toEqual([
      'بازه قیمت',
      'بازه قیمت',
    ])
  })

  it('forwards aria-labelledby to every thumb of a range slider', () => {
    const { container } = render(
      <div>
        <span id="price-heading">محدوده قیمت</span>
        <Slider defaultValue={[20, 80]} aria-labelledby="price-heading" />
      </div>,
    )
    const inputs = rangeInputs(container)
    expect(inputs).toHaveLength(2)
    expect(inputs.map((el) => el.getAttribute('aria-labelledby'))).toEqual([
      'price-heading',
      'price-heading',
    ])
  })

  it('takes its name from the label that points at its id', () => {
    const { container } = render(
      <div>
        <label htmlFor="price">محدوده قیمت</label>
        <Slider id="price" defaultValue={[20, 80]} />
      </div>,
    )
    const label = container.querySelector('label')!
    expect(
      rangeInputs(container).map((el) => el.getAttribute('aria-labelledby')),
    ).toEqual([label.id, label.id])
  })

  it('names each thumb independently via getAriaLabel', () => {
    const { container } = render(
      <Slider
        defaultValue={[20, 80]}
        getAriaLabel={(index) => (index === 0 ? 'حداقل قیمت' : 'حداکثر قیمت')}
      />,
    )
    const inputs = rangeInputs(container)
    expect(inputs).toHaveLength(2)
    expect(inputs.map((el) => el.getAttribute('aria-label'))).toEqual([
      'حداقل قیمت',
      'حداکثر قیمت',
    ])
  })
})
