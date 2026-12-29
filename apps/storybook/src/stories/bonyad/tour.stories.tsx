import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { Input } from '@bonyad/ui/input'
import { Tour, type TourStep } from '@bonyad/ui/tour'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const STEPS: TourStep[] = [
  {
    title: 'به پنل فروشگاه خوش آمدید',
    description: 'در چند قدم کوتاه بخش‌های اصلی این صفحه را ببینید.',
  },
  {
    target: '[data-tour="search"]',
    title: 'جستجوی سفارش',
    description: 'با شمارهٔ سفارش یا نام مشتری جستجو کنید.',
  },
  {
    target: '[data-tour="new-order"]',
    title: 'ثبت سفارش تازه',
    description: 'سفارش‌های تلفنی را از اینجا ثبت کنید.',
    align: 'end',
  },
  // Not on the page: the tour leaves it out.
  { target: '[data-tour="reports"]', title: 'گزارش‌ها' },
  {
    target: '[data-tour="sales"]',
    title: 'فروش امروز',
    description: 'این عدد با هر سفارش تازه به‌روز می‌شود.',
    side: 'top',
  },
]

const meta = {
  title: 'Bonyad/Tour',
  component: Tour,
  args: { steps: STEPS, open: false, onOpenChange: () => {} },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Tour>

export default meta
type Story = StoryObj<typeof meta>

function OrdersPage({ startOpen = false }: { startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  return (
    <div className="flex min-h-dvh flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          data-tour="search"
          aria-label="جستجوی سفارش"
          placeholder="جستجوی سفارش"
          className="w-56"
        />
        <Button variant="outline" onClick={() => setOpen(true)}>
          راهنمای صفحه
        </Button>
        <Button data-tour="new-order" className="ms-auto">
          سفارش تازه
        </Button>
      </div>
      <div className="h-[70dvh] rounded-lg border border-dashed" />
      <Card data-tour="sales" className="max-w-sm">
        <CardHeader>
          <CardTitle>فروش امروز</CardTitle>
          <CardDescription>تا این لحظه</CardDescription>
        </CardHeader>
        <CardContent>۱۲٬۴۰۰٬۰۰۰ تومان</CardContent>
      </Card>
      <Tour steps={STEPS} open={open} onOpenChange={setOpen} />
    </div>
  )
}

/** Opens from a button, as from a help menu. */
export const PageTour: Story = { render: () => <OrdersPage /> }

/** Opens by itself, as on a first visit. */
export const FirstVisit: Story = { render: () => <OrdersPage startOpen /> }

const EDGES: TourStep[] = [
  {
    target: '[data-tour="table"]',
    title: 'فهرست سفارش‌ها',
    description: 'از صفحه بلندتر است؛ کارت روی آن می‌ماند.',
  },
  {
    target: '[data-tour="menu"]',
    title: 'منوی پایین',
    description: 'همیشه پایین صفحه است.',
  },
]

/** An element taller than the window, and one fixed to its bottom. */
export const Edges: Story = {
  tags: ['no-screenshot'],
  render: function EdgesStory() {
    const [open, setOpen] = useState(false)
    return (
      <div className="p-6 pb-20">
        <Button variant="outline" onClick={() => setOpen(true)}>
          راهنمای صفحه
        </Button>
        <div
          data-tour="table"
          className="mt-6 h-[150dvh] rounded-lg border border-dashed"
        />
        <div
          data-tour="menu"
          className="fixed inset-x-0 bottom-0 border-t bg-card p-4 text-center"
        >
          سفارش‌ها
        </div>
        <Tour steps={EDGES} open={open} onOpenChange={setOpen} />
      </div>
    )
  },
}
