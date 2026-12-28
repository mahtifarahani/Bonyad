import { type ReactNode, useRef } from 'react'

import {
  type ThemeTransitionOrigin,
  transitionTheme,
  useRavandStrings,
  useTheme,
} from '@bonyad/ravand/app'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import {
  IconBell,
  IconBox,
  IconChevronDown,
  IconCompass,
  IconDeviceDesktop,
  IconLanguage,
  IconLogout,
  IconMoon,
  IconRestore,
  IconSettings,
  IconSun,
  IconX,
} from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { Link, useRouter } from '@tanstack/react-router'

import { notificationsQuery } from '@/modules/Notifications/api'

import { DEMO_USERS, type DemoRole, signOut, useDemoRole } from '../../auth'
import { pick, useDemoLocale } from '../../i18n'
import type { ToolbarSheet } from '../PanelToolbar/types'

const ROLES: DemoRole[] = ['manager', 'admin', 'viewer']

const ROLE_BADGE_VARIANT: Record<
  DemoRole,
  'default' | 'secondary' | 'outline'
> = {
  admin: 'default',
  manager: 'secondary',
  viewer: 'outline',
}

const ROLE_DESCRIPTIONS: Record<DemoRole, { fa: string; en: string }> = {
  manager: {
    fa: 'عملیات فروشگاه (بدون گزارش‌ها)',
    en: 'Store ops (no Reports)',
  },
  admin: {
    fa: 'دسترسی کامل شامل گزارش‌ها',
    en: 'Full access incl. Reports',
  },
  viewer: {
    fa: 'فقط خواندنی',
    en: 'Read-only access',
  },
}

const THEMES = [
  { value: 'light', icon: IconSun, fa: 'روشن', en: 'Light' },
  { value: 'dark', icon: IconMoon, fa: 'تیره', en: 'Dark' },
  { value: 'system', icon: IconDeviceDesktop, fa: 'خودکار', en: 'System' },
] as const

/** On a phone the menu is a drawer with room, so its groups become cards. */
const phoneCard =
  'max-md:divide-y max-md:divide-border/60 max-md:overflow-hidden max-md:rounded-2xl max-md:border max-md:bg-muted/40'
const phoneTile =
  'rounded-2xl border bg-muted/40 p-3 text-xs font-medium whitespace-normal'
const phoneChoice =
  'justify-center rounded-xl border border-transparent px-2 py-2 text-xs font-medium data-checked:border-border data-checked:bg-card data-checked:shadow-xs [&_[data-slot=menu-item-indicator]]:hidden'

/**
 * The account menu: switches the demo role (the router guards follow at once) and signs out. On a
 * phone it also holds what the header has no room for: notifications, the guide, theme, language.
 */
export function RoleSwitcher({
  onOpenSheet,
}: {
  onOpenSheet: (sheet: ToolbarSheet) => void
}) {
  const router = useRouter()
  const { locale, toggleLocale } = useDemoLocale()
  const { theme = 'system', setTheme } = useTheme()
  const themeOrigin = useRef<ThemeTransitionOrigin>(null)
  const strings = useRavandStrings()
  const { role, user, setRole } = useDemoRole()
  const unread = useQuery(notificationsQuery()).data?.unreadCount ?? 0

  const handleRoleChange = (nextRole: string) => {
    if (
      (nextRole !== 'manager' &&
        nextRole !== 'admin' &&
        nextRole !== 'viewer') ||
      nextRole === role
    ) {
      return
    }
    setRole(nextRole)
    void router.invalidate()
  }

  const displayName = pick(locale, { fa: user.nameFa, en: user.nameEn })
  const displayRole = pick(locale, { fa: user.roleFa, en: user.roleEn })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="group/role-trigger relative h-9 gap-2 px-2 max-md:size-9 max-md:rounded-full max-md:border max-md:p-0"
            title={pick(locale, {
              fa: `حساب کاربری: ${user.nameFa} (${user.roleFa})`,
              en: `Account: ${user.nameEn} (${user.roleEn})`,
            })}
          />
        }
      >
        <UserInitials initials={user.initials} />
        <span className="sr-only max-w-28 truncate text-xs font-medium xl:not-sr-only">
          {displayName}
        </span>
        <Badge
          variant={ROLE_BADGE_VARIANT[role]}
          className="hidden h-5 px-2 text-[11px] xl:inline-flex"
        >
          {displayRole}
        </Badge>
        <IconChevronDown
          className="size-3.5 text-muted-foreground transition-transform duration-150 group-aria-expanded/role-trigger:rotate-180 motion-reduce:transform-none max-md:hidden"
          aria-hidden
        />
        {unread > 0 && (
          <span className="absolute end-0.5 top-0.5 size-2.5 rounded-full bg-primary ring-2 ring-background md:hidden">
            <span className="sr-only">
              {pick(locale, {
                fa: `${strings.formatNumber(unread)} اعلان خوانده‌نشده`,
                en: `${strings.formatNumber(unread)} unread notifications`,
              })}
            </span>
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 max-md:flex max-md:flex-col max-md:gap-3 max-md:px-4 max-md:pt-1 max-md:pb-3 max-md:*:shrink-0"
      >
        <DropdownMenuGroup className="max-md:flex max-md:items-center max-md:gap-3">
          <UserInitials
            initials={user.initials}
            size="lg"
            className="md:hidden"
          />
          <DropdownMenuLabel className="flex min-w-0 flex-1 flex-col gap-0.5 py-2 max-md:px-0">
            <span className="truncate text-sm font-semibold text-foreground">
              {displayName}
            </span>
            <span className="truncate text-xs font-normal text-muted-foreground">
              {user.email} · {displayRole}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuItem
            className="overlay-close md:hidden"
            aria-label={pick(locale, { fa: 'بستن', en: 'Close' })}
          >
            <IconX aria-hidden />
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="max-md:hidden" />

        <DropdownMenuGroup className="grid grid-cols-2 gap-2 md:hidden">
          <DropdownMenuItem
            className={phoneTile}
            onSelect={() => onOpenSheet('notifications')}
          >
            <TileIcon>
              <IconBell aria-hidden />
            </TileIcon>
            {pick(locale, { fa: 'اعلان‌ها', en: 'Notifications' })}
            {unread > 0 && (
              <Badge className="ms-auto h-5 min-w-5 px-1.5 text-[11px]">
                {strings.formatNumber(unread)}
              </Badge>
            )}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={phoneTile}
            onSelect={() => onOpenSheet('guide')}
          >
            <TileIcon>
              <IconCompass aria-hidden />
            </TileIcon>
            {pick(locale, { fa: 'راهنمای دمو', en: 'Demo guide' })}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={phoneTile}
            render={<Link to="/products" />}
          >
            <TileIcon>
              <IconBox aria-hidden />
            </TileIcon>
            {pick(locale, { fa: 'محصولات', en: 'Products' })}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={phoneTile}
            render={<Link to="/settings" />}
          >
            <TileIcon>
              <IconSettings aria-hidden />
            </TileIcon>
            {pick(locale, { fa: 'تنظیمات', en: 'Settings' })}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuGroup>
          <DropdownMenuLabel className="max-md:px-1 max-md:pt-0">
            {pick(locale, {
              fa: 'تغییر نقش آزمایشی',
              en: 'Switch Demo Role',
            })}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            className={phoneCard}
            value={role}
            onValueChange={handleRoleChange}
          >
            {ROLES.map((itemRole) => {
              const item = DEMO_USERS[itemRole]
              return (
                <DropdownMenuRadioItem
                  key={itemRole}
                  value={itemRole}
                  closeOnSelect
                  className="py-2 max-md:rounded-none max-md:py-2.5"
                >
                  <UserInitials initials={item.initials} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {pick(locale, { fa: item.nameFa, en: item.nameEn })}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {pick(locale, ROLE_DESCRIPTIONS[itemRole])}
                    </p>
                  </div>
                  <Badge
                    variant={ROLE_BADGE_VARIANT[itemRole]}
                    className="h-5 px-2 text-[11px]"
                  >
                    {pick(locale, { fa: item.roleFa, en: item.roleEn })}
                  </Badge>
                </DropdownMenuRadioItem>
              )
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuGroup className="md:hidden">
          <DropdownMenuLabel className="px-1 pt-0">
            {pick(locale, { fa: 'ظاهر', en: 'Appearance' })}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            className="grid grid-cols-3 gap-1 rounded-2xl border bg-muted/40 p-1"
            value={theme}
            onValueChange={(value) => {
              if (value === theme) return
              const origin = themeOrigin.current
              themeOrigin.current = null
              transitionTheme(() => setTheme(value), origin)
            }}
          >
            {THEMES.map(({ value, icon: Icon, ...label }) => (
              <DropdownMenuRadioItem
                key={value}
                value={value}
                className={phoneChoice}
                onPointerDown={(event) => {
                  themeOrigin.current = { x: event.clientX, y: event.clientY }
                }}
                onKeyDown={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect()
                  if (rect.width > 0 || rect.height > 0) {
                    themeOrigin.current = {
                      x: rect.left + rect.width / 2,
                      y: rect.top + rect.height / 2,
                    }
                  }
                }}
              >
                <Icon aria-hidden />
                {pick(locale, label)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="max-md:hidden" />

        <DropdownMenuGroup className={phoneCard}>
          <DropdownMenuItem
            className="max-md:rounded-none max-md:px-3.5 md:hidden"
            onSelect={toggleLocale}
          >
            <IconLanguage aria-hidden />
            {pick(locale, { fa: 'English', en: 'فارسی' })}
          </DropdownMenuItem>
          <DropdownMenuItem
            className="max-md:rounded-none max-md:px-3.5"
            onSelect={() => window.location.reload()}
          >
            <IconRestore aria-hidden />
            {pick(locale, {
              fa: 'بازگرداندن دادهٔ اولیه',
              en: 'Reset demo data',
            })}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuItem
          variant="destructive"
          className="max-md:justify-center max-md:rounded-2xl max-md:border max-md:border-destructive/20 max-md:bg-destructive/8 max-md:font-medium"
          onSelect={() => {
            signOut()
            // The guard sends a signed-out user to the login page.
            void router.invalidate()
          }}
        >
          <IconLogout aria-hidden />
          {pick(locale, { fa: 'خروج از حساب', en: 'Sign out' })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function UserInitials({
  initials,
  size = 'sm',
  className,
}: {
  initials: string
  size?: 'sm' | 'lg'
  className?: string
}) {
  return (
    <Avatar size={size} className={className} aria-hidden>
      <AvatarFallback
        dir="ltr"
        className="bg-primary text-[11px] font-medium text-primary-foreground"
      >
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}

function TileIcon({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-xl border bg-card text-muted-foreground">
      {children}
    </span>
  )
}
