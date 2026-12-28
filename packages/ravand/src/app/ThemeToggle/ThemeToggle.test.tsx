import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../RavandProvider/RavandProvider'
import { transitionTheme } from '../useTheme/useTheme'
import { ThemeToggle } from './ThemeToggle'

const originalStartViewTransition = document.startViewTransition
const originalAnimate = document.documentElement.animate
const originalMatchMedia = window.matchMedia

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.removeAttribute('data-theme-transition')
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    writable: true,
    value: originalStartViewTransition,
  })
  Object.defineProperty(document.documentElement, 'animate', {
    configurable: true,
    writable: true,
    value: originalAnimate,
  })
  window.matchMedia = originalMatchMedia
})

function mockViewTransition() {
  let finish!: () => void
  const finished = new Promise<void>((resolve) => {
    finish = resolve
  })
  const cancel = vi.fn<() => void>()
  const animate = vi.fn<Element['animate']>(
    () => ({ cancel }) as unknown as Animation,
  )
  Object.defineProperty(document.documentElement, 'animate', {
    configurable: true,
    writable: true,
    value: animate,
  })
  const startViewTransition = vi.fn<
    (cb: () => void | Promise<void>) => ViewTransition
  >((cb) => {
    const updateCallbackDone = Promise.resolve().then(() => cb())
    const ready = updateCallbackDone.then(() => undefined)
    return {
      ready,
      finished,
      updateCallbackDone,
      skipTransition: vi.fn<() => void>(),
    } as unknown as ViewTransition
  })
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    writable: true,
    value: startViewTransition,
  })
  return { startViewTransition, animate, cancel, finish }
}

describe('ThemeToggle', () => {
  it('switches between light and dark, with a Persian name by default', () => {
    render(
      <RavandProvider locale="fa-IR" theme={{ defaultTheme: 'light' }}>
        <ThemeToggle />
      </RavandProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'رفتن به حالت تیره' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'رفتن به حالت روشن' }))
    expect(document.documentElement.classList.contains('light')).toBe(true)
  })

  it('has an English name in an LTR panel and passes props to the Button', () => {
    render(
      <RavandProvider locale="en-US" theme={{ defaultTheme: 'dark' }}>
        <ThemeToggle variant="outline" className="ms-auto" />
      </RavandProvider>,
    )
    const button = screen.getByRole('button', { name: 'Switch to light mode' })
    expect(button.className).toContain('ms-auto')
    expect(button.getAttribute('type')).toBe('button')
  })

  it('animates the circular reveal from click coordinates and cleans up after finishing', async () => {
    const { startViewTransition, animate, cancel, finish } =
      mockViewTransition()
    render(
      <RavandProvider locale="en-US" theme={{ defaultTheme: 'light' }}>
        <ThemeToggle />
      </RavandProvider>,
    )

    const button = screen.getByRole('button', { name: 'Switch to dark mode' })
    fireEvent.click(button, { clientX: 120, clientY: 40 })

    expect(startViewTransition).toHaveBeenCalledTimes(1)
    expect(document.documentElement.hasAttribute('data-theme-transition')).toBe(
      true,
    )

    const expectedRadius = Math.hypot(
      Math.max(120, window.innerWidth - 120),
      Math.max(40, window.innerHeight - 40),
    )
    const expectedDuration = Math.round(
      Math.min(640, Math.max(480, 380 + expectedRadius * 0.12)),
    )

    await waitFor(() => {
      expect(animate).toHaveBeenCalledWith(
        {
          clipPath: [
            'circle(0px at 120px 40px)',
            `circle(${expectedRadius}px at 120px 40px)`,
          ],
        },
        expect.objectContaining({
          duration: expectedDuration,
          easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
          fill: 'both',
          pseudoElement: '::view-transition-new(root)',
        }),
      )
    })
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    finish()
    await waitFor(() => {
      expect(cancel).toHaveBeenCalledTimes(1)
      expect(
        document.documentElement.hasAttribute('data-theme-transition'),
      ).toBe(false)
    })
  })

  it('falls back to the button center on keyboard activation (0, 0 click)', async () => {
    const { animate, finish } = mockViewTransition()
    render(
      <RavandProvider locale="en-US" theme={{ defaultTheme: 'light' }}>
        <ThemeToggle />
      </RavandProvider>,
    )

    const button = screen.getByRole('button', { name: 'Switch to dark mode' })
    vi.spyOn(button, 'getBoundingClientRect').mockReturnValue({
      left: 100,
      top: 20,
      width: 40,
      height: 40,
      right: 140,
      bottom: 60,
      x: 100,
      y: 20,
      toJSON: () => ({}),
    })

    fireEvent.click(button, { clientX: 0, clientY: 0 })

    await waitFor(() => {
      expect(animate).toHaveBeenCalledWith(
        {
          clipPath: [
            'circle(0px at 120px 40px)',
            expect.stringMatching(/^circle\(\d+(\.\d+)?px at 120px 40px\)$/),
          ],
        },
        expect.objectContaining({
          pseudoElement: '::view-transition-new(root)',
        }),
      )
    })

    finish()
  })

  it('skips the view transition under prefers-reduced-motion: reduce', () => {
    const { startViewTransition } = mockViewTransition()
    window.matchMedia = vi.fn<typeof window.matchMedia>((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn<() => void>(),
      removeListener: vi.fn<() => void>(),
      addEventListener: vi.fn<() => void>(),
      removeEventListener: vi.fn<() => void>(),
      dispatchEvent: vi.fn<() => boolean>(() => false),
    }))

    render(
      <RavandProvider locale="en-US" theme={{ defaultTheme: 'light' }}>
        <ThemeToggle />
      </RavandProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))
    expect(startViewTransition).not.toHaveBeenCalled()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('uses viewport center when transitionTheme is called without an origin', async () => {
    const { animate, finish } = mockViewTransition()
    const update = vi.fn<() => void>()

    transitionTheme(update)

    const cx = window.innerWidth / 2
    const cy = window.innerHeight / 2
    await waitFor(() => {
      expect(update).toHaveBeenCalledTimes(1)
      expect(animate).toHaveBeenCalledWith(
        {
          clipPath: [
            `circle(0px at ${cx}px ${cy}px)`,
            expect.stringMatching(
              new RegExp(`^circle\\(\\d+(\\.\\d+)?px at ${cx}px ${cy}px\\)$`),
            ),
          ],
        },
        expect.objectContaining({
          pseudoElement: '::view-transition-new(root)',
        }),
      )
    })

    finish()
  })

  it('waits for next-themes disableTransitionOnChange style removal before resolving the snapshot callback', async () => {
    let remainingStyles: string[] | null = null
    const startViewTransition = vi.fn<
      (cb: () => void | Promise<void>) => ViewTransition
    >((cb) => {
      const updateCallbackDone = Promise.resolve()
        .then(() => cb())
        .then(() => {
          remainingStyles = Array.from(document.head.querySelectorAll('style'))
            .map((el) => el.textContent ?? '')
            .filter(
              (text) =>
                text.startsWith('*,*::before,*::after{') &&
                text.includes('transition:none!important'),
            )
        })
      return {
        ready: updateCallbackDone,
        finished: updateCallbackDone,
        updateCallbackDone,
        skipTransition: vi.fn<() => void>(),
      } as unknown as ViewTransition
    })
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      writable: true,
      value: startViewTransition,
    })

    render(
      <RavandProvider locale="en-US" theme={{ defaultTheme: 'light' }}>
        <ThemeToggle />
      </RavandProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }))

    await waitFor(() => {
      expect(remainingStyles).toEqual([])
    })
  })
})
