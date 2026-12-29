import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Item, ItemContent, ItemGroup, ItemTitle } from '@/components/ui/item'

describe('Item in Card (patched)', () => {
  it('outdents default items and tightens spacing inside CardContent while leaving outline/muted boxes intact', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>فعالیت‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          <ItemGroup>
            <Item>
              <ItemContent>
                <ItemTitle>ردیف پیش‌فرض</ItemTitle>
              </ItemContent>
            </Item>
            <Item size="sm">
              <ItemContent>
                <ItemTitle>ردیف کوچک</ItemTitle>
              </ItemContent>
            </Item>
            <Item variant="outline">
              <ItemContent>
                <ItemTitle>ردیف خطی</ItemTitle>
              </ItemContent>
            </Item>
          </ItemGroup>
        </CardContent>
      </Card>,
    )

    const group = screen.getByRole('list')
    expect(group.className).toContain(
      'in-data-[slot=card-content]:has-[[data-slot=item][data-variant=default]]:gap-1',
    )

    const defItem = screen
      .getByText('ردیف پیش‌فرض')
      .closest('[data-slot="item"]')!
    expect(defItem.className).toContain('in-data-[slot=card-content]:w-auto')
    expect(defItem.className).toContain('in-data-[slot=card-content]:-mx-4')
    expect(defItem.className).toContain('in-data-[slot=card-content]:py-2.5')

    const smItem = screen.getByText('ردیف کوچک').closest('[data-slot="item"]')!
    expect(smItem.className).toContain('in-data-[slot=card-content]:-mx-3')
    expect(smItem.className).toContain('in-data-[slot=card-content]:py-2')

    const outlineItem = screen
      .getByText('ردیف خطی')
      .closest('[data-slot="item"]')!
    expect(outlineItem.className).not.toContain('-mx-')
  })
})
