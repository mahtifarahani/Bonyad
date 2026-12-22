import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Avatar, AvatarBadge, AvatarFallback } from '@/components/ui/avatar'

describe('Avatar (patched)', () => {
  it('clips AvatarFallback without clipping AvatarBadge on size="sm"', () => {
    const { container } = render(
      <Avatar size="sm">
        <AvatarFallback>س ر</AvatarFallback>
        <AvatarBadge />
      </Avatar>,
    )

    const root = container.querySelector('[data-slot="avatar"]')
    const fallback = container.querySelector('[data-slot="avatar-fallback"]')
    const badge = container.querySelector('[data-slot="avatar-badge"]')

    expect(root?.className).not.toContain('overflow-hidden')
    expect(fallback?.className).toContain('overflow-hidden')
    expect(fallback?.className).toContain('whitespace-nowrap')
    expect(fallback?.className).toContain(
      'group-data-[size=sm]/avatar:text-[10px]',
    )
    expect(badge).toBeTruthy()
  })
})
