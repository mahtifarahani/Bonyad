import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Toaster } from '@/components/ui/sonner'

describe('Toaster (patched)', () => {
  it('portals into document.body so root stacking contexts cannot trap toasts behind overlays', () => {
    const { container } = render(
      <div className="isolate">
        <Toaster />
      </div>,
    )
    expect(container.querySelector('[data-sonner-toaster]')).toBeNull()
    expect(
      document.body.querySelector(':scope > section[aria-label]'),
    ).not.toBeNull()
  })
})
