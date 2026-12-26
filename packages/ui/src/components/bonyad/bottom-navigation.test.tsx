import * as React from 'react'
import { IconHome, IconPackage, IconPlus, IconUsers } from '@tabler/icons-react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { DirectionProvider } from '@/components/bonyad/direction'
import { Persian } from '@/test/persian'

import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from './bottom-navigation'

describe('BottomNavigation', () => {
  it('renders a localized navigation landmark in RTL and LTR', () => {
    const { rerender } = render(
      <Persian>
        <BottomNavigation>
          <BottomNavigationList>
            <BottomNavigationItem isActive>
              <BottomNavigationIcon>
                <IconHome />
              </BottomNavigationIcon>
              <BottomNavigationLabel>خانه</BottomNavigationLabel>
            </BottomNavigationItem>
          </BottomNavigationList>
        </BottomNavigation>
      </Persian>,
    )
    expect(
      screen.getByRole('navigation', { name: 'ناوبری پایین' }),
    ).toBeTruthy()

    rerender(
      <DirectionProvider direction="ltr">
        <BottomNavigation>
          <BottomNavigationList>
            <BottomNavigationItem isActive>
              <BottomNavigationIcon>
                <IconHome />
              </BottomNavigationIcon>
              <BottomNavigationLabel>Home</BottomNavigationLabel>
            </BottomNavigationItem>
          </BottomNavigationList>
        </BottomNavigation>
      </DirectionProvider>,
    )
    expect(
      screen.getByRole('navigation', { name: 'Bottom navigation' }),
    ).toBeTruthy()
  })

  it('tracks active state, sets aria-current="page", and switches from the keyboard', async () => {
    function Demo() {
      const [active, setActive] = React.useState<'home' | 'orders'>('home')
      return (
        <BottomNavigation position="static">
          <BottomNavigationList>
            <BottomNavigationItem
              isActive={active === 'home'}
              onClick={() => setActive('home')}
            >
              <BottomNavigationIcon>
                <IconHome />
              </BottomNavigationIcon>
              <BottomNavigationLabel>خانه</BottomNavigationLabel>
            </BottomNavigationItem>
            <BottomNavigationItem
              isActive={active === 'orders'}
              onClick={() => setActive('orders')}
            >
              <BottomNavigationIcon>
                <IconPackage />
              </BottomNavigationIcon>
              <BottomNavigationLabel>سفارش‌ها</BottomNavigationLabel>
            </BottomNavigationItem>
          </BottomNavigationList>
        </BottomNavigation>
      )
    }

    render(<Demo />)
    const home = screen.getByRole('button', { name: 'خانه' })
    const orders = screen.getByRole('button', { name: 'سفارش‌ها' })
    expect(home.getAttribute('aria-current')).toBe('page')
    expect(home.hasAttribute('data-active')).toBe(true)
    expect(orders.getAttribute('aria-current')).toBeNull()

    await userEvent.tab()
    await userEvent.tab()
    expect(document.activeElement).toBe(orders)
    await userEvent.keyboard('{Enter}')

    expect(orders.getAttribute('aria-current')).toBe('page')
    expect(orders.hasAttribute('data-active')).toBe(true)
    expect(home.getAttribute('aria-current')).toBeNull()
  })

  it('composes with links through Base UI render prop without forcing button type', () => {
    render(
      <BottomNavigation position="static">
        <BottomNavigationList>
          <BottomNavigationItem
            isActive
            render={
              // Base UI merges BottomNavigationLabel children into the rendered anchor.
              // oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label
              <a href="/orders" />
            }
          >
            <BottomNavigationIcon>
              <IconPackage />
            </BottomNavigationIcon>
            <BottomNavigationLabel>سفارش‌ها</BottomNavigationLabel>
          </BottomNavigationItem>
        </BottomNavigationList>
      </BottomNavigation>,
    )

    const link = screen.getByRole('link', { name: 'سفارش‌ها' })
    expect(link.getAttribute('href')).toBe('/orders')
    expect(link.getAttribute('type')).toBeNull()
    expect(link.getAttribute('aria-current')).toBe('page')
  })

  it('applies mobileOnly, safe-area padding on floating and docked variants, and supports badges and actions', async () => {
    const onCreate = vi.fn<() => void>()
    const { container, rerender } = render(
      <BottomNavigation mobileOnly variant="floating">
        <BottomNavigationList>
          <BottomNavigationItem isActive>
            <BottomNavigationIcon>
              <IconHome />
              <BottomNavigationBadge>۳</BottomNavigationBadge>
            </BottomNavigationIcon>
            <BottomNavigationLabel>خانه</BottomNavigationLabel>
          </BottomNavigationItem>
          <BottomNavigationItem
            variant="action"
            aria-label="سفارش جدید"
            onClick={onCreate}
          >
            <BottomNavigationIcon>
              <IconPlus />
            </BottomNavigationIcon>
          </BottomNavigationItem>
          <BottomNavigationItem>
            <BottomNavigationIcon>
              <IconUsers />
              <BottomNavigationBadge variant="dot" />
            </BottomNavigationIcon>
            <BottomNavigationLabel>مشتری‌ها</BottomNavigationLabel>
          </BottomNavigationItem>
        </BottomNavigationList>
      </BottomNavigation>,
    )

    const nav = container.querySelector('[data-slot="bottom-navigation"]')
    expect(nav?.className).toContain('md:hidden')
    expect(nav?.className).toContain('env(safe-area-inset-bottom')
    expect(screen.getByText('۳')).toBeTruthy()
    expect(
      container.querySelector(
        '[data-slot="bottom-navigation-badge"][data-variant="dot"]',
      ),
    ).toBeTruthy()

    await userEvent.click(screen.getByRole('button', { name: 'سفارش جدید' }))
    expect(onCreate).toHaveBeenCalledTimes(1)

    rerender(
      <BottomNavigation variant="docked" labelVisibility="hidden">
        <BottomNavigationList>
          <BottomNavigationItem isActive>
            <BottomNavigationIcon>
              <IconHome />
            </BottomNavigationIcon>
            <BottomNavigationLabel>خانه</BottomNavigationLabel>
          </BottomNavigationItem>
        </BottomNavigationList>
      </BottomNavigation>,
    )

    const surface = container.querySelector(
      '[data-slot="bottom-navigation-surface"]',
    )
    expect(surface?.className).toContain('env(safe-area-inset-bottom')
    // Labels remain accessible to screen readers even when visually hidden.
    const label = container.querySelector(
      '[data-slot="bottom-navigation-label"]',
    )
    expect(label?.className).toContain('sr-only')
    expect(screen.getByRole('button', { name: 'خانه' })).toBeTruthy()
  })
})
