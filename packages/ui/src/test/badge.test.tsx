import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Badge, badgeVariants } from '@/components/ui/badge'

describe('Badge', () => {
  it('keeps normal text badges unchanged by default', () => {
    render(<Badge variant="secondary">پرداخت‌شده</Badge>)
    const el = screen.getByText('پرداخت‌شده')
    expect(el.getAttribute('data-shape')).toBeNull()
    expect(el.className).toContain('h-6')
    expect(el.className).toContain('px-2.5')
    expect(el.className).not.toContain('min-w-6')
  })

  it('uses a circular minimum width and tighter padding for count badges', () => {
    render(
      <>
        <Badge shape="count" variant="secondary">
          ۳
        </Badge>
        <Badge shape="count" variant="destructive">
          ۹۹+
        </Badge>
      </>,
    )
    const single = screen.getByText('۳')
    expect(single.getAttribute('data-shape')).toBe('count')
    expect(single.className).toContain('h-6')
    expect(single.className).toContain('min-w-6')
    expect(single.className).toContain('px-1.5')
    expect(single.className).toContain('tabular-nums')
    expect(single.className).not.toContain('px-2.5')

    const multi = screen.getByText('۹۹+')
    expect(multi.className).toContain('min-w-6')
    expect(badgeVariants({ shape: 'count' })).toContain('min-w-6')
  })
})
