import { DirectionProvider, useDirection } from '@bonyad/ui/direction'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Direction',
  component: DirectionProvider,
} satisfies Meta<typeof DirectionProvider>

export default meta
type Story = StoryObj<typeof meta>

function OrderTabs() {
  const direction = useDirection()
  return (
    <Tabs defaultValue="open" dir={direction} className="w-80">
      <TabsList>
        <TabsTrigger value="open">باز</TabsTrigger>
        <TabsTrigger value="sent">ارسال‌شده</TabsTrigger>
        <TabsTrigger value="done">تحویل‌شده</TabsTrigger>
      </TabsList>
      <TabsContent value="open">
        جهت خواندن: {direction === 'rtl' ? 'راست به چپ' : 'چپ به راست'}
      </TabsContent>
      <TabsContent value="sent">سفارش‌های ارسال‌شده</TabsContent>
      <TabsContent value="done">سفارش‌های تحویل‌شده</TabsContent>
    </Tabs>
  )
}

/** The language stays Persian in both; only the order and the arrow keys turn around. */
export const BothDirections: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-6">
      <DirectionProvider direction="rtl">
        <OrderTabs />
      </DirectionProvider>
      <DirectionProvider direction="ltr">
        <OrderTabs />
      </DirectionProvider>
    </div>
  ),
}
