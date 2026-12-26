import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { Persian, renderPersian } from '@/test/persian'

import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  it('toggles visibility from the keyboard', async () => {
    renderPersian(<PasswordInput aria-label="رمز عبور" defaultValue="secret" />)
    const input = screen.getByLabelText('رمز عبور')
    const toggle = screen.getByRole('button', { name: 'نمایش رمز عبور' })
    expect(input).toHaveProperty('type', 'password')
    expect(toggle.getAttribute('aria-pressed')).toBe('false')

    await userEvent.tab()
    expect(document.activeElement).toBe(input)
    await userEvent.tab()
    expect(document.activeElement).toBe(toggle)
    await userEvent.keyboard('{Enter}')
    expect(input).toHaveProperty('type', 'text')
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
  })

  it('keeps the group dir="ltr" in RTL pages so the toggle sits on the right', () => {
    const { container } = render(
      <Persian>
        <PasswordInput aria-label="رمز عبور" defaultValue="secret" />
      </Persian>,
    )
    const group = container.querySelector('[data-slot="password-input"]')
    expect(group?.getAttribute('dir')).toBe('ltr')
    expect(screen.getByLabelText('رمز عبور').getAttribute('dir')).toBe('ltr')
    expect(screen.getByRole('button', { name: 'نمایش رمز عبور' })).toBeDefined()
  })

  it('uses an English default toggle label in LTR mode', () => {
    render(
      <DirectionProvider direction="ltr">
        <PasswordInput aria-label="Password" defaultValue="secret" />
      </DirectionProvider>,
    )
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDefined()
  })

  it('marks its InputGroup as disabled when disabled', () => {
    const { container } = render(
      <PasswordInput aria-label="Password" defaultValue="secret" disabled />,
    )
    expect(
      container
        .querySelector('[data-slot="password-input"]')
        ?.getAttribute('data-disabled'),
    ).toBe('true')
  })
})
