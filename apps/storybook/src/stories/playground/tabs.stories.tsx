import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Tabs', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    variant: choice('default', ['default', 'line'], 'شکل'),
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    activation: choice(
      'automatic',
      ['automatic', 'manual'],
      'با کلیدهای جهت فوراً عوض شود یا با Enter',
    ),
    disabled: toggle(false, 'غیرفعال بودن تب آخر'),
  },
  ({ variant, disabled, ...props }) => (
    <Tabs defaultValue="orders" className="w-full max-w-md" {...props}>
      <TabsList variant={variant} aria-label="بخش‌ها">
        <TabsTrigger value="orders">سفارش‌ها</TabsTrigger>
        <TabsTrigger value="customers">مشتری‌ها</TabsTrigger>
        <TabsTrigger value="reports" disabled={disabled}>
          گزارش‌ها
        </TabsTrigger>
      </TabsList>
      <TabsContent value="orders">فهرست سفارش‌های امروز</TabsContent>
      <TabsContent value="customers">فهرست مشتری‌ها</TabsContent>
      <TabsContent value="reports">گزارش فروش این ماه</TabsContent>
    </Tabs>
  ),
)
