import { Tabs, TabsContent, TabsList, TabsTrigger } from '@bonyad/ui/tabs'
import type { Meta, StoryObj } from '@storybook/react-vite'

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
