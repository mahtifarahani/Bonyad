import { HotkeyManager } from '@tanstack/react-hotkeys'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Vitest runs without globals, so Testing Library can't register its own cleanup.
afterEach(() => {
  cleanup()
  // TanStack Hotkeys keeps one manager per page: start each test with no shortcuts or scopes.
  HotkeyManager.resetInstance()
})

// jsdom has no layout; input-otp asks what covers the focused input.
document.elementFromPoint ??= () => null

// jsdom has no matchMedia; shadcn's useIsMobile listens to it (FormDialog: dialog or drawer).
// Desktop by default.
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList
