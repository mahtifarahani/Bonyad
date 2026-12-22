import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { Button } from '@/components/ui/button'
import { PaginationLink } from '@/components/ui/pagination'

const RouterLink = ({
  to,
  children,
  ...props
}: {
  to: string
  children?: ReactNode
}) => (
  <a href={to} {...props}>
    {children}
  </a>
)

describe('Button (patched)', () => {
  it('keeps the link role of an anchor, a router Link and PaginationLink', () => {
    render(
      <>
        <Button nativeButton={false} render={<a href="/a">anchor</a>} />
        <Button
          nativeButton={false}
          render={<RouterLink to="/b">router</RouterLink>}
        />
        <PaginationLink href="?page=2">page</PaginationLink>
      </>,
    )
    for (const name of ['anchor', 'router', 'page'])
      expect(screen.getByRole('link', { name })).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('still makes other elements buttons', () => {
    render(
      <>
        <Button>native</Button>
        <Button nativeButton={false} render={<span />}>
          span
        </Button>
      </>,
    )
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })
})
