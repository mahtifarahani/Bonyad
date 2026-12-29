import {
  BottomNavigation,
  BottomNavigationBadge,
  BottomNavigationIcon,
  BottomNavigationItem,
  BottomNavigationLabel,
  BottomNavigationList,
} from '@bonyad/ui/bottom-navigation'
import type { Meta } from '@storybook/react-vite'
import {
  IconHome,
  IconPackage,
  IconPlus,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react'
import { Fragment, useState } from 'react'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Bottom Navigation',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

const ITEMS = [
  { id: 'home', label: 'خانه', icon: IconHome },
  { id: 'orders', label: 'سفارش‌ها', icon: IconPackage },
  { id: 'customers', label: 'مشتری‌ها', icon: IconUsers },
  { id: 'settings', label: 'تنظیمات', icon: IconSettings },
]

function Bar({
  action,
  badge,
  ...props
}: {
  variant: 'floating' | 'docked'
  labelVisibility: 'always' | 'active' | 'hidden'
  action: boolean
  badge: string
}) {
  const [active, setActive] = useState('orders')
  return (
    <BottomNavigation position="static" className="max-w-md" {...props}>
      <BottomNavigationList>
        {ITEMS.map(({ id, label, icon: Icon }, index) => (
          <Fragment key={id}>
            {action && index === 2 && (
              <BottomNavigationItem variant="action" aria-label="سفارش جدید">
                <BottomNavigationIcon>
                  <IconPlus />
                </BottomNavigationIcon>
              </BottomNavigationItem>
            )}
            <BottomNavigationItem
              isActive={active === id}
              onClick={() => setActive(id)}
            >
              <BottomNavigationIcon>
                <Icon />
                {id === 'orders' && badge && (
                  <BottomNavigationBadge>{badge}</BottomNavigationBadge>
                )}
              </BottomNavigationIcon>
              <BottomNavigationLabel>{label}</BottomNavigationLabel>
            </BottomNavigationItem>
          </Fragment>
        ))}
      </BottomNavigationList>
    </BottomNavigation>
  )
}

export const Playground = playground(
  {
    variant: choice(
      'floating',
      ['floating', 'docked'],
      'شناور یا چسبیده به پایین',
    ),
    labelVisibility: choice(
      'always',
      ['always', 'active', 'hidden'],
      'نمایش متن آیتم‌ها',
    ),
    action: toggle(true, 'دکمهٔ وسط'),
    badge: text('۳', 'عدد روی سفارش‌ها؛ خالی یعنی بدون عدد'),
  },
  Bar,
)
