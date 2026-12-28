import { HotkeyManager } from '@tanstack/react-hotkeys'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

// findBy* and waitFor give up after 1s by default; a first table render takes longer than that
// when every package's tests run at once (the pre-push hook).
configure({ asyncUtilTimeout: 5_000 })

// Vitest runs without globals, so Testing Library can't register its own cleanup.
afterEach(() => {
  cleanup()
  // TanStack Hotkeys keeps one manager per page: start each test with no shortcuts or scopes.
  HotkeyManager.resetInstance()
})

// jsdom has no layout; input-otp asks what covers the focused input.
document.elementFromPoint ??= () => null

// jsdom lacks the Popover API, Web Animations, ResizeObserver and scrollIntoView used by UI SDK.
HTMLElement.prototype.showPopover ??= function () {}
HTMLElement.prototype.hidePopover ??= function () {}
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= () => {}
globalThis.ResizeObserver ??= class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
document.head.append(
  Object.assign(document.createElement('style'), {
    textContent: '[popover]:not([hidden]) { display: block !important }',
  }),
)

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
