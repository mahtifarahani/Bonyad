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
    ['success', () => toast.success('Saved'), 'size-4', 'text-success'],
    ['info', () => toast.info('Update available'), 'size-6', 'text-info'],
    ['warning', () => toast.warning('Low balance'), 'size-4', 'text-warning'],
    [
      'error',
      () => toast.error('Request failed'),
      'size-4',
      'text-destructive',
    ],
  ] as const)(
    'colours the %s toast icon with its Bonyad status token',
    async (type, trigger, sizeClass, iconClass) => {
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
      expect(icon?.getAttribute('class')).toContain(sizeClass)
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

  it('defines HeroUI-style soft card tints, 1px borders, semantic text, and bare icons', () => {
    expect(surfacesCss).toMatch(/box-shadow: var\(--shadow-overlay\);/)
    expect(surfacesCss).toMatch(/gap: 0\.75rem;/)
    expect(surfacesCss).toMatch(/padding: 0\.75rem 1rem;/)

    for (const [type, tone, text] of [
      ['success', '--success-soft', '--success'],
      ['info', '--info-soft', '--info'],
      ['warning', '--warning-soft', '--warning'],
      ['error', '--destructive-soft', '--destructive'],
    ]) {
      expect(surfacesCss).toMatch(
        new RegExp(
          `\\[data-type='${type}'\\]\\s*\\{\\s*--toast-tone: var\\(${tone}\\);\\s*--toast-text: var\\(${text}\\);\\s*\\}`,
        ),
      )
    }

    expect(surfacesCss).toMatch(
      /--normal-bg: color-mix\(in oklab, var\(--popover\) 90%, var\(--toast-tone\) 10%\);/,
    )
    expect(surfacesCss).toMatch(
      /--normal-bg: color-mix\(in oklab, var\(--popover\) 88%, var\(--toast-tone\) 12%\);/,
    )
    expect(surfacesCss).toMatch(
      /--normal-border: color-mix\(\s*in oklab,\s*var\(--popover\) 65%,\s*var\(--toast-tone\) 35%\s*\);/,
    )
    expect(surfacesCss).toMatch(
      /--normal-border: color-mix\(\s*in oklab,\s*var\(--popover\) 70%,\s*var\(--toast-tone\) 30%\s*\);/,
    )
    expect(surfacesCss).toMatch(
      /--normal-text: color-mix\(\s*in oklab,\s*var\(--toast-text\) 72%,\s*var\(--popover-foreground\) 28%\s*\);/,
    )
    expect(surfacesCss).toMatch(
      /--normal-text: color-mix\(\s*in oklab,\s*var\(--toast-text\) 82%,\s*var\(--popover-foreground\) 18%\s*\);/,
    )
    expect(surfacesCss).toMatch(
      /color: color-mix\(in oklab, var\(--normal-text\) 80%, transparent\);/,
    )

    expect(surfacesCss).toMatch(/width: 1\.25rem;\s*height: 1\.25rem;/)
    expect(surfacesCss).not.toMatch(/border-radius:\s*9999px/)
    expect(surfacesCss).not.toMatch(/--toast-accent/)
    expect(surfacesCss).not.toMatch(/border-width:\s*2px/)
  })
})
