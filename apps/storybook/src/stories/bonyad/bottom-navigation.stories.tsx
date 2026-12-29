import { useState } from 'react'

import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from '@bonyad/ui/bottom-navigation'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import {
  IconChartBar,
  IconHome,
  IconPackage,
  IconPlus,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Bottom Navigation',
  component: BottomNavigation,
  decorators: [
    (Story) => <div className="mx-auto max-w-md py-6 sm:px-6">{Story()}</div>,
  ],
} satisfies Meta<typeof BottomNavigation>

export default meta
type Story = StoryObj<typeof meta>

const ITEMS = [
  { id: 'dashboard', label: 'داشبورد', icon: IconHome },
  { id: 'orders', label: 'سفارش‌ها', icon: IconPackage, badge: '۳' },
  { id: 'customers', label: 'مشتری‌ها', icon: IconUsers },
  { id: 'reports', label: 'گزارش‌ها', icon: IconChartBar, dot: true },
] as const

type TabId = (typeof ITEMS)[number]['id']

function PhoneFrame({
  activeLabel,
  children,
}: {
  activeLabel: string
  children: React.ReactNode
}) {
  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden rounded-3xl border bg-background shadow-sm">
      <div className="flex flex-1 flex-col items-center justify-center gap-1 p-6 text-center">
        <span className="text-xs text-muted-foreground">صفحهٔ فعال</span>
        <span className="text-base font-semibold">{activeLabel}</span>
      </div>
      {children}
    </div>
  )
}

export const Floating: Story = {
  render: function FloatingStory() {
    const [active, setActive] = useState<TabId>('orders')
    const current = ITEMS.find((item) => item.id === active) ?? ITEMS[0]
    return (
      <PhoneFrame activeLabel={current.label}>
        <BottomNavigation variant="floating" position="static">
          <BottomNavigationList>
            {ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <BottomNavigationItem
                  key={item.id}
                  isActive={active === item.id}
                  onClick={() => setActive(item.id)}
                >
                  <BottomNavigationIcon>
                    <Icon />
                    {'badge' in item && (
                      <BottomNavigationBadge variant="destructive">
                        {item.badge}
                      </BottomNavigationBadge>
                    )}
                    {'dot' in item && <BottomNavigationBadge variant="dot" />}
                  </BottomNavigationIcon>
                  <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
                </BottomNavigationItem>
              )
            })}
          </BottomNavigationList>
        </BottomNavigation>
      </PhoneFrame>
    )
  },
}

export const Docked: Story = {
  render: function DockedStory() {
    const [active, setActive] = useState<TabId>('dashboard')
    const current = ITEMS.find((item) => item.id === active) ?? ITEMS[0]
    return (
      <PhoneFrame activeLabel={current.label}>
        <BottomNavigation variant="docked" position="static">
          <BottomNavigationList>
            {ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <BottomNavigationItem
                  key={item.id}
                  isActive={active === item.id}
                  onClick={() => setActive(item.id)}
                >
                  <BottomNavigationIcon>
                    <Icon />
                    {'badge' in item && (
                      <BottomNavigationBadge>
                        {item.badge}
                      </BottomNavigationBadge>
                    )}
                  </BottomNavigationIcon>
                  <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
                </BottomNavigationItem>
              )
            })}
          </BottomNavigationList>
        </BottomNavigation>
      </PhoneFrame>
    )
  },
}

export const WithCenterAction: Story = {
  render: function WithCenterActionStory() {
    const [active, setActive] = useState<
      'home' | 'orders' | 'users' | 'settings'
    >('home')
    const [created, setCreated] = useState(0)
    return (
      <PhoneFrame
        activeLabel={created > 0 ? `سفارش جدید (${created})` : `بخش ${active}`}
      >
        <BottomNavigation variant="floating" position="static">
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
            <BottomNavigationItem
              variant="action"
              aria-label="ثبت سفارش جدید"
              onClick={() => setCreated((n) => n + 1)}
            >
              <BottomNavigationIcon>
                <IconPlus />
              </BottomNavigationIcon>
            </BottomNavigationItem>
            <BottomNavigationItem
              isActive={active === 'users'}
              onClick={() => setActive('users')}
            >
              <BottomNavigationIcon>
                <IconUsers />
              </BottomNavigationIcon>
              <BottomNavigationLabel>مشتری‌ها</BottomNavigationLabel>
            </BottomNavigationItem>
            <BottomNavigationItem
              isActive={active === 'settings'}
              onClick={() => setActive('settings')}
            >
              <BottomNavigationIcon>
                <IconSettings />
              </BottomNavigationIcon>
              <BottomNavigationLabel>تنظیمات</BottomNavigationLabel>
            </BottomNavigationItem>
          </BottomNavigationList>
        </BottomNavigation>
      </PhoneFrame>
    )
  },
}

export const ActiveLabelsOnly: Story = {
  render: function ActiveLabelsStory() {
    const [active, setActive] = useState<TabId>('customers')
    const current = ITEMS.find((item) => item.id === active) ?? ITEMS[0]
    return (
      <PhoneFrame activeLabel={current.label}>
        <BottomNavigation
          variant="floating"
          position="static"
          labelVisibility="active"
        >
          <BottomNavigationList>
            {ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <BottomNavigationItem
                  key={item.id}
                  isActive={active === item.id}
                  onClick={() => setActive(item.id)}
                >
                  <BottomNavigationIcon>
                    <Icon />
                  </BottomNavigationIcon>
                  <BottomNavigationLabel>{item.label}</BottomNavigationLabel>
                </BottomNavigationItem>
              )
            })}
          </BottomNavigationList>
        </BottomNavigation>
      </PhoneFrame>
    )
  },
}

export const EnglishLtr: Story = {
  render: function EnglishLtrStory() {
    const [active, setActive] = useState<'home' | 'orders' | 'customers'>(
      'orders',
    )
    return (
      <DirectionProvider direction="ltr">
        <LocaleProvider locale="en-US">
          <div dir="ltr" lang="en-US">
            <PhoneFrame activeLabel={active}>
              <BottomNavigation variant="floating" position="static">
                <BottomNavigationList>
                  <BottomNavigationItem
                    isActive={active === 'home'}
                    onClick={() => setActive('home')}
                  >
                    <BottomNavigationIcon>
                      <IconHome />
                    </BottomNavigationIcon>
                    <BottomNavigationLabel>Home</BottomNavigationLabel>
                  </BottomNavigationItem>
                  <BottomNavigationItem
                    isActive={active === 'orders'}
                    onClick={() => setActive('orders')}
                  >
                    <BottomNavigationIcon>
                      <IconPackage />
                      <BottomNavigationBadge>4</BottomNavigationBadge>
                    </BottomNavigationIcon>
                    <BottomNavigationLabel>Orders</BottomNavigationLabel>
                  </BottomNavigationItem>
                  <BottomNavigationItem
                    isActive={active === 'customers'}
                    onClick={() => setActive('customers')}
                  >
                    <BottomNavigationIcon>
                      <IconUsers />
                    </BottomNavigationIcon>
                    <BottomNavigationLabel>Customers</BottomNavigationLabel>
                  </BottomNavigationItem>
                </BottomNavigationList>
              </BottomNavigation>
            </PhoneFrame>
          </div>
        </LocaleProvider>
      </DirectionProvider>
    )
  },
}
