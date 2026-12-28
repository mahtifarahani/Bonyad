import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, render, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, describe, expect, it } from 'vitest'

import { Toaster } from '@/components/ui/sonner'

const surfacesCss = readFileSync(
  resolve(import.meta.dirname, '../styles/surfaces.css'),
  'utf8',
)

describe('Toaster semantic styling', () => {
  afterEach(() => {
    act(() => void toast.dismiss())
  })

  it.each([
    ['success', () => toast.success('Saved'), 'text-success'],
    ['info', () => toast.info('Update available'), 'text-info'],
    ['warning', () => toast.warning('Low balance'), 'text-warning'],
    ['error', () => toast.error('Request failed'), 'text-destructive'],
  ] as const)(
    'colours the %s toast icon with its Bonyad status token',
    async (type, trigger, iconClass) => {
      render(<Toaster />)
      act(() => void trigger())

      const item = await screen.findByText(
        type === 'success'
          ? 'Saved'
          : type === 'info'
            ? 'Update available'
            : type === 'warning'
              ? 'Low balance'
              : 'Request failed',
      )
      const toastEl = item.closest<HTMLElement>('[data-sonner-toast]')
      expect(toastEl?.getAttribute('data-type')).toBe(type)

      const icon = toastEl?.querySelector('[data-icon] svg')
      expect(icon).not.toBeNull()
      expect(icon?.getAttribute('class')).toContain('size-5')
      expect(icon?.getAttribute('class')).toContain(iconClass)
    },
  )

  it('keeps default and loading toasts neutral', async () => {
    render(<Toaster />)
    act(() => {
      toast('Neutral notice')
      toast.loading('Working…')
    })

    const neutral = (await screen.findByText('Neutral notice')).closest(
      '[data-sonner-toast]',
    )
    expect(neutral?.getAttribute('data-type')).toBeNull()
    expect(neutral?.querySelector('[data-icon] svg')).toBeNull()

    const loading = (await screen.findByText('Working…')).closest(
      '[data-sonner-toast]',
    )
    expect(loading?.getAttribute('data-type')).toBe('loading')
    const spinner = loading?.querySelector('[data-icon] svg')
    expect(spinner?.getAttribute('class')).toContain('text-muted-foreground')
    expect(spinner?.getAttribute('class')).toContain('animate-spin')
  })

  it('keeps the clean popover surface, subtle border, overlay shadow, and 20px icon room', () => {
    expect(surfacesCss).toMatch(/box-shadow: var\(--shadow-overlay\);/)
    expect(surfacesCss).toMatch(
      /\[data-icon\]:has\(> svg\.size-5\)\s*\{\s*width: 20px;\s*height: 20px;\s*\}/,
    )
    expect(surfacesCss).not.toMatch(/--normal-bg:/)
    expect(surfacesCss).not.toMatch(/--normal-border:/)
    expect(surfacesCss).not.toMatch(/border-width:\s*2px/)
    for (const type of ['success', 'info', 'warning', 'error']) {
      expect(surfacesCss).not.toMatch(new RegExp(`\\[data-type='${type}'\\]`))
    }
  })
})
