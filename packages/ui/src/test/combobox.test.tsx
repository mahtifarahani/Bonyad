import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxInput,
} from '@/components/ui/combobox'
import { DirectionProvider } from '@/components/ui/direction'

describe('combobox-button-names patch', () => {
  it.each([
    ['rtl' as const, 'نمایش گزینه‌ها', 'پاک کردن', 'حذف a'],
    ['ltr' as const, 'Show options', 'Clear', 'Remove a'],
  ])('names every icon button in %s', (direction, open, clear, remove) => {
    render(
      <DirectionProvider direction={direction}>
        <Combobox items={['a', 'b']}>
          <ComboboxInput aria-label="one" />
        </Combobox>
        <Combobox items={['a', 'b']} defaultValue="a">
          <ComboboxInput aria-label="two" showTrigger={false} showClear />
        </Combobox>
        <Combobox items={['a', 'b']} multiple defaultValue={['a']}>
          <ComboboxChips>
            <ComboboxChip>a</ComboboxChip>
          </ComboboxChips>
        </Combobox>
      </DirectionProvider>,
    )
    const names = screen
      .getAllByRole('button', { hidden: true })
      .map((button) => button.getAttribute('aria-label'))
    expect(names).toEqual([open, clear, remove])
  })
})
