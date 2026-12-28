import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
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

it('says how many results there are in the page’s language', async () => {
  render(
    <LocaleProvider locale="fa-IR">
      <Combobox items={['تهران', 'تبریز', 'شیراز']}>
        <ComboboxInput aria-label="شهر" />
        <ComboboxContent>
          <ComboboxList>
            {(city: string) => (
              <ComboboxItem key={city} value={city}>
                {city}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </LocaleProvider>,
  )
  await userEvent.type(screen.getByRole('combobox'), 'ت')
  await waitFor(
    () => expect(document.body.textContent).toContain('نتیجه‌ها: ۲'),
    { timeout: 4_000 },
  )
})

it('cleans up a trigger ref once, whichever kind it is', () => {
  const calls: string[] = []
  const withCleanup = (node: HTMLElement | null) => {
    calls.push(node ? 'on' : 'null')
    return () => void calls.push('off')
  }
  const plain = { current: null as HTMLButtonElement | null }
  const both = (shown: boolean) => (
    <Combobox items={['a']}>
      {shown && <ComboboxTrigger ref={withCleanup}>a</ComboboxTrigger>}
      {shown && <ComboboxTrigger ref={plain}>b</ComboboxTrigger>}
    </Combobox>
  )
  const { rerender } = render(both(true))
  expect(plain.current?.textContent).toBe('b')
  rerender(both(false))
  expect(calls).toEqual(['on', 'off'])
  expect(plain.current).toBeNull()
})
