import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { LocaleProvider } from '@/components/bonyad/locale'
import { Button } from '@/components/ui/button'
import { Kbd } from '@/components/ui/kbd'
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
        <Button render={<a href="/a">anchor</a>} />
        <Button render={<RouterLink to="/b">router</RouterLink>} />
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
        <Button render={<span />}>span</Button>
      </>,
    )
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('says in the app’s language that a press is still running, and ignores more presses', async () => {
    let finish = () => {}
    const save = vi.fn<() => Promise<void>>(
      () => new Promise<void>((resolve) => (finish = resolve)),
    )
    render(
      <LocaleProvider locale="fa-IR">
        <Button onClick={save}>ذخیره</Button>
      </LocaleProvider>,
    )
    const button = screen.getByRole('button', { name: 'ذخیره' })
    await userEvent.click(button)
    await userEvent.click(button)
    expect(save).toHaveBeenCalledOnce()
    expect(button.getAttribute('aria-busy')).toBe('true')
    await waitFor(
      () => expect(document.body.textContent).toContain('در حال بارگذاری'),
      { timeout: 3000 },
    )
    await act(async () => finish())
    expect(button.hasAttribute('aria-busy')).toBe(false)
  })

  it('uses semibold weight on primary default buttons and dir="auto" on Kbd', () => {
    const { container } = render(
      <>
        <Button>Primary</Button>
        <Button variant="outline">Outline</Button>
        <Kbd>⌘K</Kbd>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Primary' }).className).toContain(
      'font-semibold',
    )
    expect(screen.getByRole('button', { name: 'Outline' }).className).toContain(
      'font-medium',
    )
    expect(
      container.querySelector('[data-slot="kbd"]')?.getAttribute('dir'),
    ).toBe('auto')
  })
})
