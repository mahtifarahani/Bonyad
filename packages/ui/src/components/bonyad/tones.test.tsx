import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

describe('color (patched)', () => {
  it('works with every shape and stays off the element', () => {
    render(
      <>
        <Button color="success">تأیید</Button>
        <Button variant="outline" color="warning">
          بررسی
        </Button>
        <Badge variant="secondary" color="info">
          در راه
        </Badge>
        <Alert color="destructive">خطا</Alert>
      </>,
    )
    const solid = screen.getByRole('button', { name: 'تأیید' })
    expect(solid.className).toMatch(
      /tone-success\b.*\bbg-tone text-tone-foreground/,
    )
    // The blue of the plain primary button is gone.
    expect(solid.className).not.toMatch(/bg-primary|--shadow-primary/)
    expect(solid.hasAttribute('color')).toBe(false)

    const outline = screen.getByRole('button', { name: 'بررسی' })
    expect(outline.className).toContain('tone-warning')
    expect(outline.className).toContain('border-tone-text/30')

    const badge = screen.getByText('در راه')
    expect(badge.className).toContain('tone-info')
    expect(badge.className).toContain('bg-tint-tone-soft/20')
    expect(badge.className).not.toContain('bg-secondary')
    expect(screen.getByRole('alert').className).toContain('tone-destructive')
  })

  it('leaves shadcn’s look alone without a color', () => {
    render(
      <>
        <Button>ذخیره</Button>
        <Button variant="destructive">حذف</Button>
      </>,
    )
    for (const button of screen.getAllByRole('button'))
      expect(button.className).not.toContain('tone')
  })
})
