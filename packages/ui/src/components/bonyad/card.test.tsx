import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Card, CardContent, CardFooter } from '@/components/ui/card'

describe('Card (patched)', () => {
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
