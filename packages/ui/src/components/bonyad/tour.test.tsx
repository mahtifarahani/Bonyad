import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { renderPersian } from '@/test/persian'

import { Tour, type TourStep } from './tour'

const steps: TourStep[] = [
  { title: 'Welcome', description: 'A short look around.' },
  { target: '#search', title: 'Search' },
  { target: '#missing', title: 'Not on this page' },
  { target: '#create', title: 'New order' },
]

function Page({
  onOpenChange,
  onFinish,
  withCreate = true,
}: {
  onOpenChange?: (open: boolean) => void
  onFinish?: () => void
  withCreate?: boolean
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Help
      </button>
      <input id="search" />
      {withCreate && <div id="create" />}
      <Tour
        steps={steps}
        open={open}
        onOpenChange={(value) => {
          setOpen(value)
          onOpenChange?.(value)
        }}
        onFinish={onFinish}
      />
    </>
  )
}

const press = (name: string) =>
  userEvent.click(screen.getByRole('button', { name, hidden: true }))
const card = (name: string) => screen.findByRole('dialog', { name })

describe('Tour', () => {
  it('goes through the steps that are on the page, and finishes', async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>()
    const onFinish = vi.fn<() => void>()
    render(<Page onOpenChange={onOpenChange} onFinish={onFinish} />)
    await press('Help')

    expect((await card('Welcome')).textContent).toContain('1 of 3')
    expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull()
    await press('Next')
    await card('Search')
    await press('Next')
    expect((await card('New order')).textContent).toContain('3 of 3')
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull()
    expect(onOpenChange).not.toHaveBeenCalled()

    await press('Finish')
    expect(onFinish).toHaveBeenCalledOnce()
    expect(onOpenChange.mock.calls).toEqual([[false]])
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('works from the keyboard, and gives the focus back', async () => {
    const onFinish = vi.fn<() => void>()
    render(<Page onFinish={onFinish} />)
    await press('Help')
    await card('Welcome')
    const next = screen.getByRole('button', { name: 'Next' })
    await waitFor(() => expect(document.activeElement).toBe(next))

    await userEvent.keyboard('{Enter}')
    await card('Search')
    expect(document.activeElement).toBe(next)
    // Previous leaves with the first step; the focus stays in the card.
    await press('Previous')
    await card('Welcome')
    expect(document.activeElement).toBe(next)

    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onFinish).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Help' }),
    )
  })

  it('ends with Skip, and starts over the next time', async () => {
    const onFinish = vi.fn<() => void>()
    render(<Page onFinish={onFinish} />)
    await press('Help')
    await card('Welcome')
    await press('Next')
    await card('Search')
    await press('Skip')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(onFinish).not.toHaveBeenCalled()

    await press('Help')
    await card('Welcome')
  })

  it('goes on when the element of its step leaves the page', async () => {
    const { rerender } = render(<Page />)
    await press('Help')
    await card('Welcome')
    await press('Next')
    await press('Next')
    await card('New order')
    rerender(<Page withCreate={false} />)
    expect((await card('Search')).textContent).toContain('2 of 2')
  })

  it('speaks Persian', async () => {
    renderPersian(<Page />)
    await press('Help')
    expect((await card('Welcome')).textContent).toContain('۱ از ۳')
    expect(screen.getByRole('button', { name: 'بعدی' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'رد کردن' })).toBeTruthy()
  })
})
