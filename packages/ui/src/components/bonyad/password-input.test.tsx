import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  it('toggles visibility from the keyboard', async () => {
    render(<PasswordInput aria-label="رمز عبور" defaultValue="secret" />)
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
})
