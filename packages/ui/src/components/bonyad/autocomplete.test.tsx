import { createAgent } from '@ui-sdk/react/agent'
import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  type AutocompleteProps,
} from './autocomplete'

const jobs = ['کارشناس فروش', 'مدیر فروش', 'حسابدار']

const show = (props: AutocompleteProps = {}) =>
  renderPersian(
    <Autocomplete items={jobs} {...props}>
      <AutocompleteInput aria-label="عنوان شغلی" showClear showTrigger />
      <AutocompleteContent>
        <AutocompleteEmpty />
        <AutocompleteList />
      </AutocompleteContent>
    </Autocomplete>,
  )
const field = () =>
  screen.getByRole<HTMLInputElement>('combobox', { name: 'عنوان شغلی' })
const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent)

describe('Autocomplete', () => {
  it('keeps any text as the value, and a suggestion only fills it in', async () => {
    const onValueChange = vi.fn<(value: string) => void>()
    show({ onValueChange: (value) => onValueChange(value) })
    await userEvent.type(field(), 'فروش')
    expect(onValueChange).toHaveBeenLastCalledWith('فروش')
    expect(options()).toEqual(['کارشناس فروش', 'مدیر فروش'])
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('مدیر فروش')

    await userEvent.clear(field())
    await userEvent.type(field(), 'مشاور')
    await userEvent.tab()
    expect(field().value).toBe('مشاور')
    expect(onValueChange).toHaveBeenLastCalledWith('مشاور')
  })

  it('renders one list, with groups, a disabled item and the typed part marked', async () => {
    show({
      items: [
        { type: 'group', label: 'فروش', items: ['کارشناس فروش', 'مدیر فروش'] },
        { type: 'separator' },
        { value: 'acc', label: 'حسابدار فروشگاه', disabled: true },
      ],
    })
    await userEvent.type(field(), 'فروش')
    expect(screen.getAllByRole('listbox')).toHaveLength(1)
    const group = screen.getByRole('group', { name: 'فروش' })
    expect(within(group).getAllByRole('option')).toHaveLength(2)
    expect(group.querySelector('mark')?.textContent).toBe('فروش')
    expect(
      screen
        .getByRole('option', { name: 'حسابدار فروشگاه' })
        .getAttribute('aria-disabled'),
    ).toBe('true')
  })

  it('draws items with a function', async () => {
    renderPersian(
      <Autocomplete items={jobs}>
        <AutocompleteInput aria-label="عنوان شغلی" />
        <AutocompleteContent>
          <AutocompleteList>
            {(job: string) => (
              <AutocompleteItem key={job} value={job} label={job}>
                شغل: {job}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompleteContent>
      </Autocomplete>,
    )
    await userEvent.type(field(), 'حساب')
    await userEvent.click(screen.getByRole('option'))
    expect(field().value).toBe('حسابدار')
  })

  it('says in Persian that it loads, and that nothing matches', async () => {
    const { unmount } = show({ items: [], filter: false, status: 'loading' })
    await userEvent.type(field(), 'ک')
    expect(await screen.findByText('در حال بارگذاری')).toBeTruthy()
    unmount()
    show()
    await userEvent.type(field(), 'خلبان')
    expect(await screen.findByText('موردی پیدا نشد')).toBeTruthy()
  })

  it('names its buttons, and clears', async () => {
    show({ defaultValue: 'حسابدار' })
    expect(screen.getByRole('button', { name: 'نمایش گزینه‌ها' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'پاک کردن' }))
    expect(field().value).toBe('')
  })

  it('takes any text from an agent', async () => {
    show({ defaultValue: 'حسابدار' })
    const agent = createAgent()
    const read = () =>
      agent.snapshot().find(({ label }) => label === 'عنوان شغلی')
    expect(read()).toMatchObject({
      component: 'autocomplete',
      value: 'حسابدار',
    })
    await act(() =>
      agent.act({
        steps: [{ ref: 'عنوان شغلی', action: 'setValue', args: ['مشاور'] }],
      }),
    )
    expect(field().value).toBe('مشاور')
    expect(read()?.value).toBe('مشاور')
  })

  it('matches Persian items when typed with Arabic ی/ک and digits', async () => {
    show({ items: ['علی کریمی', 'سفارش ۱۲۳', 'مدیر محصول'] })
    await userEvent.type(field(), 'علي ك')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByRole('option', { name: 'علی کریمی' })).toBeTruthy()
    expect(screen.getByRole('option').querySelector('mark')?.textContent).toBe(
      'علی ک',
    )
  })

  it('does not set bare duration-100 on the popup (which would animate left in RTL)', async () => {
    show()
    await userEvent.type(field(), 'فروش')
    const content = document.querySelector('[data-slot="autocomplete-content"]')
    expect(content).not.toBeNull()
    expect(content?.className.split(/\s+/)).not.toContain('duration-100')
  })
})
