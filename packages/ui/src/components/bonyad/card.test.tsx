import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Card, CardContent, CardFooter, CardTitle } from '@/components/ui/card'

describe('Card (patched)', () => {
  it('renders CardTitle as a div, or as a heading with `render`', () => {
    const { container } = render(
      <>
        <CardTitle>ساده</CardTitle>
        {/* oxlint-disable-next-line jsx-a11y/heading-has-content -- CardTitle fills it */}
        <CardTitle render={<h2 />} className="text-lg">
          سفارش‌ها
        </CardTitle>
      </>,
    )
    expect(container.querySelector('div[data-slot="card-title"]')).toBeTruthy()
    const heading = screen.getByRole('heading', { level: 2, name: 'سفارش‌ها' })
    expect(heading.dataset.slot).toBe('card-title')
    expect(heading.className).toContain('font-semibold')
    expect(heading.className).toContain('text-lg')
  })

  it('is no scroll container, so that something sticky in it sticks to the page', () => {
    const { container } = render(<Card />)
    const { className } = container.querySelector('[data-slot="card"]')!
    expect(className).toContain('overflow-clip')
    expect(className).not.toContain('overflow-hidden')
  })

  it('stacks CardContent until the app lays it out', () => {
    const { container } = render(
      <CardContent className="flex items-center justify-between" />,
    )
    const classes = [
      ...container.querySelector('[data-slot="card-content"]')!.classList,
    ]
    // `flex` is the app's own, and `:not(.flex)` then turns the column off.
    expect(classes).toContain('flex')
    expect(classes).toContain('[:where(&:not(.flex))]:flex-col')
    expect(classes).not.toContain('flex-col')
  })

  it('drops bottom padding via :has() instead of negative margin on a bordered CardFooter', () => {
    const { container } = render(
      <Card className="overflow-hidden p-0">
        <CardContent>محتوا</CardContent>
        <CardFooter className="border-t">دکمه</CardFooter>
      </Card>,
    )
    const card = container.querySelector('[data-slot="card"]')!
    const footer = container.querySelector('[data-slot="card-footer"]')!

    expect(card.className).toContain(
      'has-[>[data-slot=card-footer].border-t]:pb-0',
    )
    // A form between the card and its parts counts too.
    expect(card.className).toContain(
      'has-[>form>[data-slot=card-footer].border-t]:pb-0',
    )
    expect(footer.className).not.toContain('-mb-')
    expect(footer.className).toContain('[.border-t]:bg-muted/50')
  })
})
