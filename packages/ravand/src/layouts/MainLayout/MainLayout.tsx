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
} from '@bonyad/ui/sidebar'
import { Link, Outlet, useMatchRoute } from '@tanstack/react-router'

import { useRavandStrings } from '../../app'
import { useMenu } from '../../router'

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
 * component of the protected layout route.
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
    <SidebarProvider>
      {/* shadcn's Sidebar is a raw div: name it as the navigation landmark. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <Sidebar role="navigation" aria-label={t.mainMenu}>
        {brand && <SidebarHeader>{brand}</SidebarHeader>}
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {menu.map(({ to, title, icon: Icon }) => (
                  <SidebarMenuItem key={to}>
                    <SidebarMenuButton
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
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          {toolbar}
        </header>
        {/* SidebarInset is the page's <main>. */}
        <div className="min-w-0 flex-1 p-4 md:p-6">
          {children ?? <Outlet />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
