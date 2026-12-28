import { HotkeysProvider } from '@tanstack/react-hotkeys'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HotkeyKbd } from './HotkeyKbd'

const renderOn = (platform: 'mac' | 'windows', hotkey: 'Mod+K' | ['G', 'O']) =>
  render(
    <HotkeysProvider defaultOptions={{ platform }}>
      <HotkeyKbd hotkey={hotkey} data-testid="keys" />
    </HotkeysProvider>,
  )

describe('HotkeyKbd', () => {
  it('shows one keycap per key, with the platform’s modifier', () => {
    renderOn('mac', 'Mod+K')
    const keys = screen.getByTestId('keys')
    // Outer element inherits direction so `ms-auto` aligns to inline-end in RTL; inner wrapper locks LTR key order.
    expect(keys.hasAttribute('dir')).toBe(false)
    expect(keys.querySelector('[dir="ltr"]')).toBeTruthy()
    expect(
      [...keys.querySelectorAll('[data-slot="kbd"]')].map((k) => k.textContent),
    ).toEqual(['⌘', 'K'])
  })

  it('writes Ctrl outside macOS', () => {
    renderOn('windows', 'Mod+K')
    expect(screen.getByTestId('keys').textContent).toBe('CtrlK')
  })

  it('shows a sequence step by step', () => {
    renderOn('windows', ['G', 'O'])
    expect(
      [...screen.getByTestId('keys').querySelectorAll('[data-slot="kbd"]')].map(
        (k) => k.textContent,
      ),
    ).toEqual(['G', 'O'])
  })

  it('hides on touch devices without hover', () => {
    renderOn('mac', 'Mod+K')
    expect(screen.getByTestId('keys').className).toContain(
      '[@media(hover:none)]:hidden',
    )
  })

  it('keeps its keys out of a control’s name, and readable elsewhere', () => {
    render(
      <>
        <button type="button">
          New order <HotkeyKbd hotkey="C" />
        </button>
        <p data-testid="text">
          Press <HotkeyKbd hotkey="C" />
        </p>
      </>,
    )
    expect(screen.getByRole('button', { name: 'New order' })).toBeTruthy()
    expect(
      screen.getByTestId('text').querySelector('[aria-hidden="true"]'),
    ).toBeNull()
  })
})
