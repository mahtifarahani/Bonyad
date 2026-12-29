import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../RavandProvider/RavandProvider'

describe('KeyboardShortcuts', () => {
  it('does not open the shortcuts modal on ? while focus is inside an overlay', async () => {
    render(
      <RavandProvider locale="en-US">
        <div role="alertdialog" aria-label="Custom overlay">
          <button type="button">Inside overlay</button>
        </div>
        <button type="button">Outside overlay</button>
      </RavandProvider>,
    )

    const inside = screen.getByRole('button', { name: 'Inside overlay' })
    inside.focus()
    fireEvent.keyDown(inside, { key: '?', code: 'Slash', shiftKey: true })
    expect(
      screen.queryByRole('dialog', { name: 'Keyboard shortcuts' }),
    ).toBeNull()

    const outside = screen.getByRole('button', { name: 'Outside overlay' })
    outside.focus()
    fireEvent.keyDown(outside, { key: '?', code: 'Slash', shiftKey: true })
    await waitFor(() =>
      expect(
        screen.getByRole('dialog', { name: 'Keyboard shortcuts' }),
      ).toBeTruthy(),
    )
  })

  it('opens on the ؟ of a Persian or Arabic keyboard, and lists the shortcut once', async () => {
    render(
      <RavandProvider locale="fa-IR">
        <input aria-label="نام" />
      </RavandProvider>,
    )

    // Typing a question in a field is not the shortcut.
    const input = screen.getByRole('textbox', { name: 'نام' })
    input.focus()
    fireEvent.keyDown(input, { key: '؟', code: 'Slash', shiftKey: true })
    expect(screen.queryByRole('dialog')).toBeNull()

    input.blur()
    fireEvent.keyDown(document.body, {
      key: '؟',
      code: 'Slash',
      shiftKey: true,
    })
    const dialog = await screen.findByRole('dialog', {
      name: 'میانبرهای صفحه‌کلید',
    })
    expect(
      within(dialog).getAllByText('میانبرهای صفحه‌کلید', { selector: 'dt' }),
    ).toHaveLength(1)
  })
})
