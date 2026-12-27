import { act, render, screen } from '@testing-library/react'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Toaster } from '@/components/ui/sonner'

const show = vi.fn<() => void>()
const hide = vi.fn<() => void>()

describe('useToastLayer', () => {
  // jsdom has no popovers.
  beforeEach(() => {
    Object.assign(HTMLElement.prototype, {
      showPopover: show,
      hidePopover: hide,
    })
  })
  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover')
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover')
    vi.clearAllMocks()
  })

  it('is in the top layer only while there are toasts', async () => {
    render(<Toaster />)
    expect(show).not.toHaveBeenCalled()

    act(() => void toast('Saved', { id: 'saved' }))
    await screen.findByText('Saved')
    await vi.waitFor(() => expect(show).toHaveBeenCalledTimes(1))
    expect(hide).not.toHaveBeenCalled()

    act(() => void toast.dismiss('saved'))
    await vi.waitFor(() => expect(hide).toHaveBeenCalledTimes(1))
    expect(show).toHaveBeenCalledTimes(1)
  })
})
