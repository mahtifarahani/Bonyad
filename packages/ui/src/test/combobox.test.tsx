import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxInput,
} from '@/components/ui/combobox'
import { LocaleProvider } from '@/components/bonyad/locale'

describe('combobox-button-names patch', () => {
  it.each([
    ['fa-IR', 'نمایش گزینه‌ها', 'پاک کردن', 'حذف a'],
    ['en-US', 'Show options', 'Clear', 'Remove a'],
  ])('names every icon button in %s', (locale, open, clear, remove) => {
    render(
      <LocaleProvider locale={locale}>
        <Combobox items={['a', 'b']}>
          <ComboboxInput aria-label="one" />
        </Combobox>
        <Combobox items={['a', 'b']} defaultValue="a">
          <ComboboxInput aria-label="two" showTrigger={false} showClear />
        </Combobox>
        <Combobox items={['a', 'b']} multiple defaultValue={['a']}>
          <ComboboxChips>
            <ComboboxChip value="a">a</ComboboxChip>
          </ComboboxChips>
        </Combobox>
      </LocaleProvider>,
    )
    const names = screen
      .getAllByRole('button', { hidden: true })
      .map((button) => button.getAttribute('aria-label'))
    expect(names).toEqual([open, clear, remove])
  })
})
