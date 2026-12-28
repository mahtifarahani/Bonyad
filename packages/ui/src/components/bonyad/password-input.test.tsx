import { fireEvent, render, screen, waitFor } from '@testing-library/react'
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

  it('keeps the slots the group styles find, and adds no autocomplete of its own', () => {
    render(<PasswordInput aria-label="Password" />)
    const input = screen.getByLabelText('Password')
    expect(input.getAttribute('data-slot')).toBe('input-group-control')
    expect(input.getAttribute('autocomplete')).toBe('')
  })

  it('stays shown when its form is submitted or reset', async () => {
    const { container } = render(
      <form onSubmit={(event) => event.preventDefault()}>
        <PasswordInput aria-label="Password" defaultValue="secret" />
      </form>,
    )
    const toggle = screen.getByRole('button', { name: 'Show password' })
    await userEvent.click(toggle)
    const form = container.querySelector('form')!
    fireEvent.submit(form)
    fireEvent.reset(form)
    await waitFor(() =>
      expect(screen.getByLabelText('Password')).toHaveProperty('type', 'text'),
    )
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
  })

  it('transitions opacity and scale on the eye icons and respects reduced motion', () => {
    render(<PasswordInput aria-label="Password" defaultValue="secret" />)
    const toggle = screen.getByRole('button', { name: 'Show password' })
    const icons = toggle.querySelectorAll('svg')
    expect(icons).toHaveLength(2)
    for (const icon of icons) {
      const classes = icon.getAttribute('class') ?? ''
      expect(classes).toContain('transition-[opacity,scale]')
      expect(classes).toContain('motion-reduce:transition-none')
    }
  })

  it('says when Caps Lock is on', () => {
    renderPersian(<PasswordInput aria-label="رمز عبور" />)
    const input = screen.getByLabelText('رمز عبور')
    expect(screen.getByRole('status').textContent).toBe('')
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true })
    expect(screen.getByRole('status').textContent).toBe('Caps Lock روشن است')
    fireEvent.blur(input)
    expect(screen.getByRole('status').textContent).toBe('')
  })
})
