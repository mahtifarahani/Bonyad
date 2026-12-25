import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { RavandProvider } from '../RavandProvider/RavandProvider'
import { ThemeToggle } from './ThemeToggle'

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
})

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
})
