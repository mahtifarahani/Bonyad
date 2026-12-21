import type { ReactNode } from 'react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@bonyad/ui/sidebar'
import { useHotkey } from '@tanstack/react-hotkeys'
import { Link, Outlet, useMatchRoute } from '@tanstack/react-router'

import { ravandHotkeys, useRavandStrings } from '../../app'
import { useMenu, useRouteHotkeys } from '../../router'

export interface MainLayoutProps {
  /** Shown at the top of the sidebar (logo or panel name). */
  brand?: ReactNode
  /** Shown in the header after the sidebar toggle (search, user menu, …). */
  toolbar?: ReactNode
  /** Replaces the default `<Outlet />`. */
  children?: ReactNode
}

/**
 * The panel shell, built from shadcn's sidebar parts: a `Sidebar` with the routes that have
 * `staticData.menu` (a `Sheet` on mobile), and a `SidebarInset` with a header and the page. The
 * sidebar opens on the inline start (the right side in RTL), `Sidebar`'s default. Use it as the
 * component of the protected layout route. It registers the panel's shortcuts: `Mod+B` toggles
 * the sidebar, and each route's `staticData.hotkey` opens it (`useRouteHotkeys`).
 *
 * @example
 * export const Route = createFileRoute('/(app)')({
 *   beforeLoad: guard(),
 *   component: () => <MainLayout brand={<Logo />} />,
 * })
 */
export function MainLayout({ brand, toolbar, children }: MainLayoutProps) {
  const menu = useMenu()
  const matchRoute = useMatchRoute()
  const t = useRavandStrings()

  return (
    <SidebarProvider className="h-dvh overflow-hidden">
      <PanelHotkeys />
      {/* shadcn's Sidebar is a raw div: name it as the navigation landmark. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <Sidebar role="navigation" aria-label={t.mainMenu}>
        {brand && <SidebarHeader>{brand}</SidebarHeader>}
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {menu.map(({ to, title, icon: Icon }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
                      className="h-10 gap-2.5 rounded-lg px-3 text-sm [&_svg]:size-[18px]"
                      isActive={!!matchRoute({ to, fuzzy: true })}
                      render={<Link to={to} />}
                    >
                      {Icon && <Icon />}
                      <span>{title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset className="min-h-0 overflow-hidden">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          {toolbar}
        </header>
        {/* SidebarInset is the page's <main>. Scrolling here keeps the scrollbar on the inline-end
            edge (left in RTL Persian, right in LTR English) so it never shifts the sidebar. */}
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 [scrollbar-gutter:stable] md:p-6">
          {children ?? <Outlet />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

/** The shell's shortcuts; inside `SidebarProvider` for `toggleSidebar`. */
function PanelHotkeys() {
  const t = useRavandStrings()
  const { toggleSidebar } = useSidebar()
  // Also catches shadcn's own Mod+B listener (on window), so the sidebar toggles once.
  useHotkey(ravandHotkeys.toggleSidebar, toggleSidebar, {
    requireReset: true,
    meta: { name: t.toggleSidebar, group: t.shortcutsGeneral },
  })
  useRouteHotkeys()
  return null
}
