import { createAgent } from '@ui-sdk/react/agent'
import { createTriggerMenuController } from '@ui-sdk/react/trigger-menu'
import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import {
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  TriggerMenuInput,
  TriggerMenuList,
  type TriggerMenuProps,
  TriggerMenuStatus,
} from './trigger-menu'

const people = [
  { value: 'sara', label: 'سارا احمدی' },
  { value: 'alireza', label: 'علی‌رضا کریمی' },
]

// UI SDK opens the menu only for a real key press, which jsdom can't send, so the tests open it with a
// controller. Real typing: `text-suggestions.interactions.spec.ts` in Storybook.
const menu = createTriggerMenuController()
const openWith = (trigger: string) =>
  act(async () => void menu.open({ trigger }))

function Note(props: Partial<TriggerMenuProps>) {
  const [text, setText] = useState('')
  return (
    <TriggerMenu
      controller={menu}
      triggers={[{ char: '@', items: people }]}
      {...props}
    >
      <TriggerMenuInput
        aria-label="یادداشت"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <TriggerMenuStatus />
      <TriggerMenuContent>
        <TriggerMenuEmpty />
        <TriggerMenuList />
      </TriggerMenuContent>
    </TriggerMenu>
  )
}
const field = () =>
  screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'یادداشت' })
const options = () =>
  screen.queryAllByRole('option').map((option) => option.textContent)

describe('TriggerMenu', () => {
  it('puts a person into the text with the keyboard', async () => {
    const onSelect = vi.fn<(value: string) => void>()
    renderPersian(<Note onSelect={(value) => onSelect(value)} />)
    await userEvent.type(field(), 'سلام ')
    await openWith('@')
    await waitFor(() => expect(options()).toHaveLength(2))
    expect(screen.getAllByRole('listbox')).toHaveLength(1)
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(field().value).toBe('سلام @علی‌رضا کریمی ')
    expect(onSelect).toHaveBeenCalledWith('alireza')
    expect(document.activeElement).toBe(field())
  })

  it('searches past a zero-width non-joiner', async () => {
    renderPersian(<Note />)
    await openWith('@')
    await userEvent.type(field(), 'علی‌ر')
    await waitFor(() => expect(options()).toEqual(['علی‌رضا کریمی']))
  })

  it('says in Persian that nothing matches, and how many do', async () => {
    renderPersian(<Note />)
    await openWith('@')
    await userEvent.type(field(), 'س')
    expect(await screen.findByText('نتیجه‌ها: ۱')).toBeTruthy()
    await userEvent.type(field(), 'ژژ')
    expect(
      (await screen.findAllByText('موردی پیدا نشد')).length,
    ).toBeGreaterThan(0)
  })

  it('inserts the text of a command', async () => {
    renderPersian(
      <Note
        triggers={[
          {
            char: '/',
            boundary: 'start',
            items: [{ value: 'thanks', label: 'تشکر' }],
            insert: () => 'از خرید شما سپاسگزاریم.',
          },
        ]}
      />,
    )
    await openWith('/')
    await waitFor(() => expect(options()).toEqual(['تشکر']))
    await userEvent.keyboard('{Enter}')
    expect(field().value).toBe('از خرید شما سپاسگزاریم.')
  })

  it('is one named text field for an agent', async () => {
    renderPersian(<Note />)
    const agent = createAgent()
    const seen = agent.snapshot().filter(({ label }) => label === 'یادداشت')
    expect(seen.map(({ component }) => component)).toContain('textarea')
    await act(() =>
      agent.act({
        steps: [{ ref: 'یادداشت', action: 'setValue', args: ['پیگیری شد'] }],
      }),
    )
    expect(field().value).toBe('پیگیری شد')
  })
})
