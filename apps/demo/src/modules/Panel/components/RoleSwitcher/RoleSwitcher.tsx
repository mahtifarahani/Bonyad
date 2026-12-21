import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@bonyad/ui/dropdown-menu'
import { IconChevronDown } from '@tabler/icons-react'
import { useRouter } from '@tanstack/react-router'

import { DEMO_USERS, type DemoRole, useDemoRole } from '../../auth'
import { pick, useDemoLocale } from '../../i18n'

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

/** Switches the active demo role and invalidates router guards immediately. */
export function RoleSwitcher() {
  const router = useRouter()
  const { locale } = useDemoLocale()
  const { role, user, setRole } = useDemoRole()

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
            className="group/role-trigger h-9 gap-2 px-2"
            title={pick(locale, {
              fa: `حساب کاربری: ${user.nameFa} (${user.roleFa})`,
              en: `Account: ${user.nameEn} (${user.roleEn})`,
            })}
          />
        }
      >
        <Avatar size="sm" aria-hidden>
          <AvatarFallback
            dir="ltr"
            className="bg-primary text-[11px] font-medium text-primary-foreground"
          >
            {user.initials}
          </AvatarFallback>
        </Avatar>
        <span className="sr-only max-w-28 truncate text-xs font-medium md:not-sr-only">
          {displayName}
        </span>
        <Badge
          variant={ROLE_BADGE_VARIANT[role]}
          className="hidden h-5 px-2 text-[10px] sm:inline-flex"
        >
          {displayRole}
        </Badge>
        <IconChevronDown
          className="size-3.5 text-muted-foreground transition-transform duration-150 group-aria-expanded/role-trigger:rotate-180 motion-reduce:transform-none"
          aria-hidden
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5 py-2">
            <span className="text-sm font-medium text-foreground">
              {displayName}
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              {user.email} · {displayRole}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuLabel>
            {pick(locale, {
              fa: 'تغییر نقش آزمایشی',
              en: 'Switch Demo Role',
            })}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={role} onValueChange={handleRoleChange}>
            {ROLES.map((itemRole) => {
              const item = DEMO_USERS[itemRole]
              return (
                <DropdownMenuRadioItem
                  key={itemRole}
                  value={itemRole}
                  className="items-start py-2"
                >
                  <Avatar size="sm" className="mt-0.5" aria-hidden>
                    <AvatarFallback
                      dir="ltr"
                      className="bg-primary text-[11px] font-medium text-primary-foreground"
                    >
                      {item.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium">
                        {pick(locale, { fa: item.nameFa, en: item.nameEn })}
                      </span>
                      <Badge
                        variant={ROLE_BADGE_VARIANT[itemRole]}
                        className="h-4.5 px-1.5 text-[10px]"
                      >
                        {itemRole}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {pick(locale, ROLE_DESCRIPTIONS[itemRole])}
                    </p>
                  </div>
                </DropdownMenuRadioItem>
              )
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
