/* oxlint-disable jsx-a11y/control-has-associated-label, jsx-a11y/prefer-tag-over-role -- the roles are
   what these tests are about, and Item fills the link */
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Item,
  ItemContent,
  ItemGroup,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item'

const title = (text: string) => (
  <ItemContent>
    <ItemTitle>{text}</ItemTitle>
  </ItemContent>
)

describe('ItemGroup (patched)', () => {
  it('is a list that owns only list items', () => {
    render(
      <ItemGroup>
        <Item>{title('الف')}</Item>
        <ItemSeparator />
        <Item render={<a href="/b" />}>{title('ب')}</Item>
        <Item role="listitem">{title('پ')}</Item>
        <Item render={<li />}>{title('ت')}</Item>
      </ItemGroup>,
    )
    const list = screen.getByRole('list')
    expect(
      [...list.children].map((child) => child.getAttribute('role')),
    ).toEqual(['listitem', 'none', 'listitem', 'listitem', 'listitem'])
    expect(within(list).getAllByRole('listitem')).toHaveLength(4)
    // A link stays a link, inside its list item.
    const link = within(list).getByRole('link', { name: 'ب' })
    expect(link.dataset.slot).toBe('item')
    expect(link.parentElement!.getAttribute('role')).toBe('listitem')
  })

  it('adds no role outside a list', () => {
    render(
      <>
        <Item data-testid="alone" />
        <ItemGroup role="group">
          <Item data-testid="grouped" />
        </ItemGroup>
      </>,
    )
    expect(screen.getByTestId('alone').hasAttribute('role')).toBe(false)
    expect(screen.getByTestId('grouped').hasAttribute('role')).toBe(false)
  })
})
