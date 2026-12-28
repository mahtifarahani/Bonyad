import { render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { toast } from 'sonner'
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
      document.body.querySelector(
        ':scope > [data-bonyad-toast-layer] > section[aria-label]',
      ),
    ).not.toBeNull()
  })

  it('shows a toast that a page raises while it mounts', async () => {
    const Page = () => {
      useEffect(() => {
        toast('ذخیره شد')
      }, [])
      return null
    }
    render(
      <>
        <Toaster />
        <Page />
      </>,
    )
    expect(await screen.findByText('ذخیره شد')).toBeTruthy()
  })
})
