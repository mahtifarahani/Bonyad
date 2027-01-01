import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const MENU_CATEGORIES = [
  { id: 'all', label: 'همه', description: 'نمایش تمام ۱۶ مورد منوی کافه بام.' },
  {
    id: 'breakfast',
    label: 'صبحانه',
    description: 'صبحانه بام، شکسوکا و کاسهٔ ماست و میوه.',
  },
  {
    id: 'hot-drinks',
    label: 'نوشیدنی گرم',
    description: 'اسپرسو، کاپوچینو و چای هل و دارچین.',
  },
  {
    id: 'cold-drinks',
    label: 'نوشیدنی سرد',
    description: 'لیموناد نعنا، کلد برو و موهیتو توت‌فرنگی.',
  },
  {
    id: 'mains',
    label: 'غذای اصلی',
    description: 'کباب کوبیده، خورشت قیمه و ساندویچ مرغ تند.',
  },
  {
    id: 'starters',
    label: 'پیش‌غذا',
    description: 'سوپ روز، نان سیر و بشقاب مزه.',
  },
  {
    id: 'salads',
    label: 'سالاد',
    description: 'سالاد سزار، سالاد فصل و سالاد کینوا.',
  },
  {
    id: 'dessert',
    label: 'دسر',
    description: 'چیزکیک پسته، فالودهٔ شیرازی و کیک شکلات.',
  },
] as const

const meta = {
  title: 'Bonyad/Tabs',
  component: Tabs,
  decorators: [(Story) => <div className="w-full p-4">{Story()}</div>],
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

function MenuTabs({
  variant = 'default',
  defaultValue = 'all',
  listClassName,
}: {
  variant?: 'default' | 'line'
  defaultValue?: (typeof MENU_CATEGORIES)[number]['id']
  listClassName?: string
}) {
  return (
    <Tabs defaultValue={defaultValue}>
      <TabsList variant={variant} className={listClassName}>
        {MENU_CATEGORIES.map((category) => (
          <TabsTrigger key={category.id} value={category.id}>
            {category.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {MENU_CATEGORIES.map((category) => (
        <TabsContent
          key={category.id}
          value={category.id}
          className="rounded-lg border p-4"
        >
          {category.description}
        </TabsContent>
      ))}
    </Tabs>
  )
}

export const ScrollDefault: Story = {
  render: () => <MenuTabs variant="default" defaultValue="all" />,
}

export const ScrollLine: Story = {
  render: () => <MenuTabs variant="line" defaultValue="all" />,
}

export const ScrollInitialEnd: Story = {
  render: () => <MenuTabs variant="default" defaultValue="dessert" />,
}

function LateCountTabs() {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="flex flex-col items-start gap-4">
      <Tabs defaultValue="mains" className="max-w-full">
        <TabsList variant="line" aria-label="دسته‌های منو">
          {MENU_CATEGORIES.map((category) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.label}
              {loaded && (
                <Badge shape="count" variant="secondary">
                  ۱٬۲۵۰
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
        {MENU_CATEGORIES.map((category) => (
          <TabsContent key={category.id} value={category.id}>
            {category.description}
          </TabsContent>
        ))}
      </Tabs>
      <Button variant="outline" onClick={() => setLoaded(true)}>
        رسیدن شمارنده‌ها
      </Button>
    </div>
  )
}

/** Counts that arrive after the page make every tab wider; the selected tab stays in view. */
export const LateCounts: Story = {
  render: () => <LateCountTabs />,
}

/** A row wider than the dialog scrolls inside it and does not stretch the dialog's content. */
export const InDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        منوی کافه
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>منوی کافه</DialogTitle>
          <DialogDescription>یک دسته را انتخاب کنید.</DialogDescription>
        </DialogHeader>
        <MenuTabs variant="line" defaultValue="all" />
      </DialogContent>
    </Dialog>
  ),
}

export const Wrapped: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <MenuTabs
        variant="default"
        defaultValue="all"
        listClassName="flex h-auto w-full flex-wrap"
      />
      <MenuTabs
        variant="line"
        defaultValue="mains"
        listClassName="flex h-auto w-full flex-wrap"
      />
    </div>
  ),
}
