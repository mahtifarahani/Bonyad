// Sidebar: every documented export ships (source and dist), and the
// sidebar-cookie-restore patch (patches/sidebar-cookie-restore.patch).
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import * as sidebar from '@/components/ui/sidebar'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar'
import { Persian } from '@/test/persian'

// The exports the Sidebar docs (dist/docs/sidebar.md) list.
const documented = [
  'Sidebar',
  'SidebarContent',
  'SidebarFooter',
  'SidebarGroup',
  'SidebarGroupAction',
  'SidebarGroupContent',
  'SidebarGroupLabel',
  'SidebarHeader',
  'SidebarInput',
  'SidebarInset',
  'SidebarMenu',
  'SidebarMenuAction',
  'SidebarMenuBadge',
  'SidebarMenuButton',
  'SidebarMenuItem',
  'SidebarMenuSkeleton',
  'SidebarMenuSub',
  'SidebarMenuSubButton',
  'SidebarMenuSubItem',
  'SidebarProvider',
  'SidebarRail',
  'SidebarSeparator',
  'SidebarTrigger',
  'useSidebar',
]

// jsdom has no matchMedia (useIsMobile).
beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
})
afterEach(() => {
  vi.unstubAllGlobals()
  document.cookie = 'sidebar_state=; path=/; max-age=0'
})

describe('Sidebar exports', () => {
  it('exports every documented name, SidebarSeparator included', () => {
    expect(Object.keys(sidebar).sort()).toEqual([...documented].sort())
  })

  const distDir = join(import.meta.dirname, '../../dist')
  it.skipIf(!existsSync(join(distDir, 'components/ui/sidebar.js')))(
    'ships every documented name in the built JS, types and docs',
    () => {
      const exported = (file: string) =>
        readFileSync(join(distDir, file), 'utf8')
          .match(/export \{([^}]*)\}/)![1]
          .split(',')
          .map((name) => name.trim())
          .filter(Boolean)
          .sort()
      expect(exported('components/ui/sidebar.js')).toEqual(
        [...documented].sort(),
      )
      expect(exported('components/ui/sidebar.d.ts')).toEqual(
        [...documented].sort(),
      )
      const docs = readFileSync(join(distDir, 'docs/sidebar.md'), 'utf8')
      const imported = /^- Import: `import \{ ([^}]*) \}/m.exec(docs)![1]
      expect(imported.split(', ').sort()).toEqual([...documented].sort())
    },
  )

  it('renders every part, SidebarSeparator included', () => {
    render(
      <Persian>
        <SidebarProvider>
          <Sidebar collapsible="icon">
            <SidebarHeader>
              <SidebarInput aria-label="جستجو" />
            </SidebarHeader>
            <SidebarSeparator />
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>فروش</SidebarGroupLabel>
                <SidebarGroupAction aria-label="افزودن" />
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton>سفارش‌ها</SidebarMenuButton>
                      <SidebarMenuAction aria-label="بیشتر" />
                      <SidebarMenuBadge>۱۲</SidebarMenuBadge>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#">
                            مرجوعی‌ها
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                      <SidebarMenuSkeleton showIcon />
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
            <SidebarFooter />
            <SidebarRail />
          </Sidebar>
          <SidebarInset>
            <SidebarTrigger />
          </SidebarInset>
        </SidebarProvider>
      </Persian>,
    )
    const separator = document.querySelector('[data-sidebar=separator]')
    expect(separator).not.toBeNull()
    expect(separator!.getAttribute('data-orientation')).toBe('horizontal')
    expect(screen.getByText('سفارش‌ها')).toBeTruthy()
  })

  it('uses logical inline-end placement and a 24px desktop target for sidebar actions', () => {
    render(
      <Persian>
        <SidebarProvider>
          <Sidebar>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>فروش</SidebarGroupLabel>
                <SidebarGroupAction aria-label="افزودن" />
                <SidebarGroupContent>
                  <SidebarMenu>
                    <SidebarMenuItem>
                      <SidebarMenuButton>سفارش‌ها</SidebarMenuButton>
                      <SidebarMenuAction aria-label="بیشتر" />
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton href="#">
                            مرجوعی‌ها
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </SidebarMenuItem>
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </SidebarProvider>
      </Persian>,
    )

    const groupAction = screen.getByRole('button', { name: 'افزودن' })
    expect(groupAction.className).toMatch(/\btop-3 end-2\.5 .*\bw-6\b/)
    expect(groupAction.className).not.toMatch(/\bright-/)

    const menuAction = screen.getByRole('button', { name: 'بیشتر' })
    expect(menuAction.className).toContain('end-0.5')
    expect(menuAction.className).toContain('w-6')
    expect(menuAction.className).toContain('aspect-square')
    expect(menuAction.className).toContain('top-1')
    expect(menuAction.className).toContain(
      'peer-data-[size=default]/menu-button:top-1',
    )
    expect(menuAction.className).toContain(
      'peer-data-[size=sm]/menu-button:top-0.5',
    )
    expect(menuAction.className).toContain(
      'peer-data-[size=lg]/menu-button:top-2',
    )
    expect(menuAction.className).not.toMatch(/\bright-/)

    const subButton = screen.getByRole('link', { name: 'مرجوعی‌ها' })
    expect(subButton.className).toContain('-translate-x-px')
    expect(subButton.className).toContain('rtl:translate-x-px')
  })
})

describe('sidebar-cookie-restore patch', () => {
  // Shows the provider's state and toggles it.
  function Probe() {
    const { state, toggleSidebar } = useSidebar()
    return (
      <button type="button" onClick={toggleSidebar}>
        {state}
      </button>
    )
  }
  const state = () => screen.getByRole('button').textContent

  it.each([
    ['false', 'collapsed'],
    ['true', 'expanded'],
  ])('restores sidebar_state=%s without defaultOpen', (cookie, expected) => {
    document.cookie = `sidebar_state=${cookie}; path=/`
    render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>,
    )
    expect(state()).toBe(expected)
  })

  it('reads the cookie among others', () => {
    document.cookie = 'theme=dark; path=/'
    document.cookie = 'sidebar_state=false; path=/'
    render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>,
    )
    expect(state()).toBe('collapsed')
    document.cookie = 'theme=; path=/; max-age=0'
  })

  it('opens without a cookie', () => {
    render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>,
    )
    expect(state()).toBe('expanded')
  })

  it('saves a toggle, and the next provider restores it', async () => {
    const user = userEvent.setup()
    const { unmount } = render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>,
    )
    await user.click(screen.getByRole('button'))
    expect(state()).toBe('collapsed')
    expect(document.cookie).toContain('sidebar_state=false')
    unmount()

    render(
      <SidebarProvider>
        <Probe />
      </SidebarProvider>,
    )
    expect(state()).toBe('collapsed')
    await user.click(screen.getByRole('button'))
    expect(state()).toBe('expanded')
    expect(document.cookie).toContain('sidebar_state=true')
  })

  it.each([
    [false, 'true', 'collapsed'],
    [true, 'false', 'expanded'],
  ])(
    'an explicit defaultOpen={%s} wins over sidebar_state=%s',
    (defaultOpen, cookie, expected) => {
      document.cookie = `sidebar_state=${cookie}; path=/`
      render(
        <SidebarProvider defaultOpen={defaultOpen}>
          <Probe />
        </SidebarProvider>,
      )
      expect(state()).toBe(expected)
    },
  )

  it('a controlled open wins over the cookie and defaultOpen', async () => {
    document.cookie = 'sidebar_state=false; path=/'
    const onOpenChange = vi.fn<(open: boolean) => void>()
    const user = userEvent.setup()
    render(
      <SidebarProvider open defaultOpen={false} onOpenChange={onOpenChange}>
        <Probe />
      </SidebarProvider>,
    )
    expect(state()).toBe('expanded')
    await user.click(screen.getByRole('button'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    // Still controlled: the parent did not change `open`.
    expect(state()).toBe('expanded')
  })
})

describe('sidebar-skeleton-id patch', () => {
  it('derives a deterministic width in 50..89% without Math.random()', () => {
    const randomSpy = vi.spyOn(Math, 'random')
    const { container } = render(<SidebarMenuSkeleton />)
    const text = container.querySelector<HTMLElement>(
      '[data-sidebar="menu-skeleton-text"]',
    )
    const width = text?.style.getPropertyValue('--skeleton-width') ?? ''
    const value = Number.parseInt(width, 10)

    expect(randomSpy).not.toHaveBeenCalled()
    expect(width).toMatch(/^\d+%$/)
    expect(value).toBeGreaterThanOrEqual(50)
    expect(value).toBeLessThanOrEqual(89)
    randomSpy.mockRestore()
  })
})
