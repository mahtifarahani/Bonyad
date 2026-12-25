import { fireEvent, render, screen } from '@testing-library/react'
import { ThemeProvider } from 'next-themes'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { RavandProvider } from '../RavandProvider/RavandProvider'
import { useTheme } from './useTheme'

/** Shows `theme / resolvedTheme` and sets the theme from two buttons. */
function Probe() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  return (
    <>
      <p>{`${theme ?? 'none'} / ${resolvedTheme ?? 'none'}`}</p>
      <button type="button" onClick={() => setTheme('dark')}>
        dark
      </button>
      <button type="button" onClick={() => setTheme('light')}>
        light
      </button>
    </>
  )
}

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
})

describe('useTheme', () => {
  it("is RavandProvider's theme: system by default, set as a class on <html>", () => {
    render(
      <RavandProvider locale="fa-IR">
        <Probe />
      </RavandProvider>,
    )
    // jsdom's matchMedia (test setup) never prefers dark: system resolves to light.
    expect(screen.getByText('system / light')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'dark' }))
    expect(screen.getByText('dark / dark')).toBeTruthy()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')
  })

  it("takes RavandProvider's theme options", () => {
    render(
      <RavandProvider
        locale="fa-IR"
        theme={{ defaultTheme: 'dark', storageKey: 'panel' }}
      >
        <Probe />
      </RavandProvider>,
    )
    expect(screen.getByText('dark / dark')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'light' }))
    expect(localStorage.getItem('panel')).toBe('light')
  })

  it('renders without React’s script tag error', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<RavandProvider locale="fa-IR">{null}</RavandProvider>)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it('has no theme with theme={false} and no app ThemeProvider', () => {
    render(
      <RavandProvider locale="fa-IR" theme={false}>
        <Probe />
      </RavandProvider>,
    )
    expect(screen.getByText('none / none')).toBeTruthy()
  })

  it("uses the app's own ThemeProvider with theme={false}", () => {
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <RavandProvider locale="fa-IR" theme={false}>
          <Probe />
        </RavandProvider>
      </ThemeProvider>,
    )
    expect(screen.getByText('light / light')).toBeTruthy()
  })
})
