import { useState } from 'react'
import {
  BottomNavigation,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from '@bonyad/ui/bottom-navigation'
import { useLocale } from '@bonyad/ui/locale'
import {
  IconHome,
  IconPackage,
  IconPlus,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react'

const ITEMS = [
  { id: 'home', label: 'خانه', icon: IconHome },
  { id: 'orders', label: 'سفارش‌ها', icon: IconPackage },
  { id: 'users', label: 'مشتری‌ها', icon: IconUsers },
  { id: 'settings', label: 'تنظیمات', icon: IconSettings },
] as const

export default function BottomNavigationWithCenterAction() {
  const [active, setActive] = useState<(typeof ITEMS)[number]['id']>('home')
  const [created, setCreated] = useState(0)
  const { formatNumber } = useLocale()
  const current = ITEMS.find((item) => item.id === active) ?? ITEMS[0]

  return (
    <div className="flex h-60 w-full max-w-sm flex-col justify-between overflow-hidden rounded-3xl border bg-background shadow-sm">
      <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6">
        <span className="text-xs text-muted-foreground">صفحهٔ فعال</span>
        <span className="text-base font-semibold">
          {created > 0
            ? `سفارش جدید (${formatNumber(created)})`
            : current.label}
        </span>
      </div>
      <BottomNavigation variant="floating" position="static">
        <BottomNavigationList>
          {ITEMS.slice(0, 2).map((item) => (
            <BottomNavigationItem
              key={item.id}
              isActive={active === item.id}
              onClick={() => setActive(item.id)}
            >
              <BottomNavigationIcon>
                <item.icon />
              </BottomNavigationIcon>
              <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
            </BottomNavigationItem>
          ))}
          <BottomNavigationItem
            variant="action"
            aria-label="ثبت سفارش جدید"
            onClick={() => setCreated((n) => n + 1)}
          >
            <BottomNavigationIcon>
              <IconPlus />
            </BottomNavigationIcon>
          </BottomNavigationItem>
          {ITEMS.slice(2).map((item) => (
            <BottomNavigationItem
              key={item.id}
              isActive={active === item.id}
              onClick={() => setActive(item.id)}
            >
              <BottomNavigationIcon>
                <item.icon />
              </BottomNavigationIcon>
              <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
            </BottomNavigationItem>
          ))}
        </BottomNavigationList>
      </BottomNavigation>
    </div>
  )
}
