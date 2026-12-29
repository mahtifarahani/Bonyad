'use client'

import {
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from '@bonyad/ui/bottom-navigation'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@bonyad/ui/drawer'
import { Separator } from '@bonyad/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@bonyad/ui/sidebar'
import { IconDots } from '@tabler/icons-react'
import { useHotkey } from '@tanstack/react-hotkeys'
import { Outlet, useRouterState } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { ravandHotkeys, useRavandStrings } from '../../app'
import { type MenuItem, useMenu, useRouteHotkeys } from '../../router'
import { groupMenu } from './groupMenu'
import { MenuLink } from './MenuLink'
import { useActivePath } from './useActivePath'

export interface MainLayoutBottomNavOptions {
  /** Visual style of the mobile bottom navigation bar (default `'floating'`). */
  variant?: 'floating' | 'docked'
  /**
   * Maximum slots shown in the mobile bar (default `5`). When more menu routes exist, the last
   * slot becomes a "More" button that opens the whole menu in a bottom drawer.
   */
  maxItems?: number
  /** Show the "More" button when menu routes overflow `maxItems` (default `true`). */
  showMore?: boolean
  /** Controls when item labels are shown (default `'always'`). */
  labelVisibility?: 'always' | 'active' | 'hidden'
}

export interface MainLayoutProps {
  /** Shown at the top of the sidebar, and in the mobile header when the sidebar is collapsed into a sheet. */
  brand?: ReactNode
  /** Shown in the header after the sidebar toggle (search, user menu, …). */
  toolbar?: ReactNode
  /**
   * Opt-in mobile bottom navigation (`< md`), built from `useMenu()` with
   * `@bonyad/ui/bottom-navigation` and Apple safe-area spacing. Pass `true` for defaults
   * (`floating`), or an options object. The header's sidebar toggle then hides on phones, since the
   * bar's "More" button opens the whole menu (it stays with `showMore: false`).
   */
  bottomNavigation?: boolean | MainLayoutBottomNavOptions
  /** Replaces the default `<Outlet />`. */
  children?: ReactNode
}

/**
 * The panel shell, built from shadcn's sidebar parts: a `Sidebar` with the routes that have
 * `staticData.menu` (a `Sheet` on mobile), and a `SidebarInset` with a header and the page. The
 * sidebar opens on the inline start (the right side in RTL), `Sidebar`'s default. Pass
 * `bottomNavigation` to enable an animated mobile bottom navigation bar (`< md`) with Apple
 * safe-area support. Use it as the component of the protected layout route. It registers the
 * panel's shortcuts: `Mod+B` toggles the sidebar (closed at first below 1024px), and each route's `staticData.hotkey` opens it
 * (`useRouteHotkeys`). A route's `staticData.menu.group` puts it under a section heading in the
 * sidebar, the mobile "More" drawer and `CommandPalette`; `staticData.menu.badge` shows a count
 * beside its title (use `<Badge shape="count" variant="secondary">` for counts).
 *
 * The page scrolls inside the shell (`data-slot="main-content"`), not in the window. Give
 * `createRouter` `scrollRestoration: true` and
 * `scrollToTopSelectors: ['[data-slot="main-content"]']`, so a new page opens at its top and Back
 * returns to where the user was.
 *
 * @example
 * export const Route = createFileRoute('/(app)')({
 *   beforeLoad: guard(),
 *   component: () => <MainLayout brand={<Logo />} bottomNavigation />,
 * })
 */
export function MainLayout({
  brand,
  toolbar,
  bottomNavigation,
  children,
}: MainLayoutProps) {
  const menu = useMenu()
  const activePath = useActivePath(menu)
  const bottomNavOptions: MainLayoutBottomNavOptions | undefined =
    bottomNavigation === true
      ? {}
      : bottomNavigation
        ? bottomNavigation
        : undefined
  const bottomNavVariant = bottomNavOptions?.variant ?? 'floating'
  const showBottomNav = Boolean(bottomNavOptions && menu.length > 0)
  const menuIsInBar = showBottomNav && bottomNavOptions?.showMore !== false
  const startsClosed = useSidebarStartsClosed()

  return (
    <SidebarProvider
      className="h-dvh overflow-hidden"
      defaultOpen={startsClosed ? false : undefined}
    >
      <PanelHotkeys />
      <MainSidebar brand={brand} menu={menu} activePath={activePath} />
      <SidebarInset className="group/main min-h-0 overflow-hidden">
        <header
          data-slot="main-header"
          className="flex h-14 min-w-0 shrink-0 items-center gap-2 border-b bg-background/95 px-3 backdrop-blur-sm md:px-4"
        >
          <div className="flex min-w-0 shrink-0 items-center gap-2">
            {/* On a phone the bar's "More" drawer has the whole menu. */}
            <SidebarTrigger
              className={cn('shrink-0', menuIsInBar && 'max-md:hidden')}
            />
            {brand && (
              <div
                data-slot="main-header-brand"
                className="flex max-w-44 min-w-0 items-center overflow-hidden md:hidden [&>*]:min-w-0"
              >
                {brand}
              </div>
            )}
          </div>
          {toolbar && (
            <>
              <Separator
                orientation="vertical"
                className="hidden h-4 data-vertical:self-center md:block"
              />
              <div
                data-slot="main-header-toolbar"
                className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2"
              >
                {toolbar}
              </div>
            </>
          )}
        </header>
        {/* SidebarInset is the page's <main>. Scrolling here keeps the scrollbar on the inline-end
            edge (left in RTL Persian, right in LTR English) so it never shifts the sidebar. The
            router resets and restores it by these attributes (`scrollToTopSelectors`).
            `relative`: it must contain the absolute hidden inputs of radios, checkboxes and selects.
            Otherwise they overflow the <main>, and focusing one scrolls the whole shell away. */}
        <div
          data-slot="main-content"
          data-scroll-restoration-id="main-content"
          className={cn(
            'relative min-h-0 min-w-0 flex-1 overflow-y-auto p-(--page-padding) [--page-padding:--spacing(4)] [scrollbar-gutter:stable] md:[--page-padding:--spacing(6)]',
            showBottomNav &&
              bottomNavVariant === 'floating' &&
              'max-md:pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]',
            // Room for a long form's `FormActions sticky`, which takes the bottom edge.
            'max-md:has-[[data-slot=form-actions][data-sticky]]:pb-[calc(5.75rem+env(safe-area-inset-bottom,0px))]',
            // The same for a list's selection bar, whose actions may take two rows.
            'max-md:has-[[data-slot=data-table-selection-bar]]:pb-[calc(8.25rem+env(safe-area-inset-bottom,0px))]',
          )}
        >
          {children ?? <Outlet />}
        </div>
        {showBottomNav && bottomNavOptions && (
          <MainLayoutMobileNav menu={menu} options={bottomNavOptions} />
        )}
      </SidebarInset>
    </SidebarProvider>
  )
}

const NARROW = '(max-width: 1023px)'

function subscribeToNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Below `lg` an open sidebar leaves the page too little room, so it starts closed there, unless the
 * user has opened or closed it before (the cookie `SidebarProvider` saves).
 */
function useSidebarStartsClosed() {
  return useSyncExternalStore(
    subscribeToNarrow,
    () =>
      window.matchMedia(NARROW).matches &&
      !/(?:^|;\s*)sidebar_state=(?:true|false)/.test(document.cookie),
    () => false,
  )
}

/** Mobile bottom navigation bar wired to `useMenu()` and the menu drawer. */
function MainLayoutMobileNav({
  menu,
  options,
}: {
  menu: MenuItem[]
  options: MainLayoutBottomNavOptions
}) {
  const activePath = useActivePath(menu)
  const t = useRavandStrings()

  const variant = options.variant ?? 'floating'
  const maxItems = Math.max(2, options.maxItems ?? 5)
  const showMore = options.showMore ?? true
  const hasExplicitBottom = menu.some((item) => item.bottom === true)
  const candidates = hasExplicitBottom
    ? menu.filter((item) => item.bottom === true)
    : menu.filter((item) => item.bottom !== false)

  const hasOverflow =
    candidates.length > maxItems || candidates.length < menu.length
  const needsMoreButton = showMore && hasOverflow
  const visibleItems = candidates.slice(
    0,
    needsMoreButton ? Math.max(1, maxItems - 1) : maxItems,
  )
  const visiblePaths = new Set(visibleItems.map((item) => item.to))
  const hasActiveOverflow = menu.some(
    (item) => !visiblePaths.has(item.to) && item.to === activePath,
  )

  return (
    <BottomNavigation
      mobileOnly
      variant={variant}
      position={variant === 'floating' ? 'fixed' : 'static'}
      labelVisibility={options.labelVisibility ?? 'always'}
      aria-label={t.bottomNavigation}
      className={cn(
        // A long form's `FormActions sticky` or a list's selection bar takes its place.
        'group-has-[[data-slot=form-actions][data-sticky]]/main:hidden group-has-[[data-slot=data-table-selection-bar]]/main:hidden',
        variant === 'docked' && 'shrink-0',
      )}
    >
      <BottomNavigationList>
        {visibleItems.map(
          ({ to, title, shortTitle, icon: Icon, badge: Badge }) => (
            <BottomNavigationItem
              key={to}
              isActive={to === activePath}
              render={<MenuLink to={to} active={to === activePath} />}
            >
              {Icon && (
                <BottomNavigationIcon>
                  <Icon />
                  {Badge && (
                    <span className="absolute -top-2 start-3 z-1 flex *:h-4 *:min-w-4 *:px-1 *:text-[10px]">
                      <Badge />
                    </span>
                  )}
                </BottomNavigationIcon>
              )}
              <BottomNavigationLabel>
                {shortTitle ?? title}
              </BottomNavigationLabel>
            </BottomNavigationItem>
          ),
        )}
        {needsMoreButton && (
          <MenuDrawer menu={menu}>
            <BottomNavigationIcon>
              <IconDots />
              {hasActiveOverflow && <BottomNavigationBadge variant="dot" />}
            </BottomNavigationIcon>
            <BottomNavigationLabel>{t.moreMenu}</BottomNavigationLabel>
          </MenuDrawer>
        )}
      </BottomNavigationList>
    </BottomNavigation>
  )
}

/** The bar's "More" button and the drawer it slides up: every menu route as a grid of tiles. */
function MenuDrawer({
  menu,
  children,
}: {
  menu: MenuItem[]
  children: ReactNode
}) {
  const activePath = useActivePath(menu)
  const t = useRavandStrings()
  const { isMobile } = useSidebar()
  const [open, setOpen] = useState(false)
  // The drawer is portaled, so the bar's `md:hidden` doesn't hide it on a wider window.
  if (open && !isMobile) setOpen(false)
  const closeOnFollow = useCloseOnFollow(useCallback(() => setOpen(false), []))
  const groups = groupMenu(menu)
  const hasGroups = groups.some((group) => group.label !== undefined)
  const renderTile = ({ to, title, icon: Icon, badge: Badge }: MenuItem) => (
    <MenuLink
      key={to}
      to={to}
      active={to === activePath}
      onClick={(event) => closeOnFollow(event, to)}
      className="flex min-h-20 min-w-0 flex-col items-center justify-center gap-2 rounded-2xl bg-muted/50 px-2 py-3 text-center text-xs font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:bg-primary/10 aria-[current=page]:font-semibold aria-[current=page]:text-(--primary-hover)"
    >
      {Icon && <Icon className="size-6" />}
      <span className="line-clamp-2 max-w-full">{title}</span>
      {Badge && <Badge />}
    </MenuLink>
  )

  return (
    <Drawer showSwipeHandle open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<BottomNavigationItem />}>
        {children}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader className="pb-4">
          <DrawerTitle>{t.mainMenu}</DrawerTitle>
        </DrawerHeader>
        <nav
          aria-label={t.mainMenu}
          className={cn(
            'min-h-0 overflow-y-auto px-4 pt-0.5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
            hasGroups ? 'flex flex-col gap-4' : 'grid grid-cols-3 gap-2',
          )}
        >
          {hasGroups
            ? groups.map((section, index) => (
                <section
                  key={section.label ?? `ungrouped-${index}`}
                  aria-label={section.label}
                  className="flex flex-col gap-2"
                >
                  {section.label && (
                    <h3 className="px-1 text-xs font-medium text-muted-foreground">
                      {section.label}
                    </h3>
                  )}
                  <div className="grid grid-cols-3 gap-2">
                    {section.items.map(renderTile)}
                  </div>
                </section>
              ))
            : menu.map(renderTile)}
        </nav>
      </DrawerContent>
    </Drawer>
  )
}

/**
 * Closes a phone's menu drawer when the page changes, so a navigation that the app blocks leaves it
 * open. Returns the links' `onClick`: a link to the page that is already open changes nothing, and
 * closes the drawer by itself.
 */
function useCloseOnFollow(close: () => void) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const shown = useRef(pathname)
  useEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    close()
  }, [pathname, close])

  return (event: MouseEvent<HTMLAnchorElement>, to: string) => {
    const { target } = event.currentTarget
    const plain =
      !event.defaultPrevented &&
      event.button === 0 &&
      !(event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) &&
      (!target || target === '_self')
    if (plain && trimPath(to) === trimPath(pathname)) close()
  }
}

const trimPath = (path: string) => path.replace(/\/+$/, '')

/** The panel sidebar: closes its mobile drawer when a link is followed, leaving desktop alone. */
function MainSidebar({
  brand,
  menu,
  activePath,
}: {
  brand?: ReactNode
  menu: MenuItem[]
  activePath: string | undefined
}) {
  const t = useRavandStrings()
  const { isMobile, setOpenMobile } = useSidebar()
  const closeOnFollow = useCloseOnFollow(
    useCallback(() => {
      if (isMobile) setOpenMobile(false)
    }, [isMobile, setOpenMobile]),
  )

  const groups = groupMenu(menu)

  return (
    // shadcn's Sidebar is a raw div: name it as the navigation landmark.
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    <Sidebar role="navigation" aria-label={t.mainMenu}>
      {brand && <SidebarHeader>{brand}</SidebarHeader>}
      <SidebarContent>
        {groups.map((section, index) => (
          <SidebarGroup key={section.label ?? `ungrouped-${index}`}>
            {section.label && (
              <SidebarGroupLabel className="px-3">
                {section.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {section.items.map(
                  ({ to, title, icon: Icon, badge: Badge }) => (
                    <SidebarMenuItem key={to}>
                      <SidebarMenuButton
                        className="h-10 gap-2.5 rounded-lg px-3 text-sm [&_svg]:size-[18px]"
                        isActive={to === activePath}
                        render={
                          <MenuLink
                            to={to}
                            active={to === activePath}
                            onClick={(event) => closeOnFollow(event, to)}
                          />
                        }
                      >
                        {Icon && <Icon />}
                        <span className="min-w-0 flex-1 truncate">{title}</span>
                        {Badge && <Badge />}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ),
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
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
