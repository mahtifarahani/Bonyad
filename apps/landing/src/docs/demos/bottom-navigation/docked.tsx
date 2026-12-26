import { useState } from 'react'
import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from '@bonyad/ui/bottom-navigation'
import {
  IconChartBar,
  IconHome,
  IconPackage,
  IconUsers,
} from '@tabler/icons-react'

const ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: IconHome },
  { id: 'orders', label: 'Orders', icon: IconPackage, badge: '3' },
  { id: 'customers', label: 'Customers', icon: IconUsers },
  { id: 'reports', label: 'Reports', icon: IconChartBar },
] as const

export default function BottomNavigationDocked() {
  const [active, setActive] =
    useState<(typeof ITEMS)[number]['id']>('dashboard')
  const current = ITEMS.find((item) => item.id === active) ?? ITEMS[0]

  return (
    <div className="flex h-60 w-full max-w-sm flex-col justify-between overflow-hidden rounded-3xl border bg-background shadow-sm">
      <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6">
        <span className="text-xs text-muted-foreground">Current page</span>
        <span className="text-base font-semibold">{current.label}</span>
      </div>
      <BottomNavigation
        variant="docked"
        position="static"
        labelVisibility="active"
      >
        <BottomNavigationList>
          {ITEMS.map((item) => (
            <BottomNavigationItem
              key={item.id}
              isActive={active === item.id}
              onClick={() => setActive(item.id)}
            >
              <BottomNavigationIcon>
                <item.icon />
                {'badge' in item && (
                  <BottomNavigationBadge>{item.badge}</BottomNavigationBadge>
                )}
              </BottomNavigationIcon>
              <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
            </BottomNavigationItem>
          ))}
        </BottomNavigationList>
      </BottomNavigation>
    </div>
  )
}
