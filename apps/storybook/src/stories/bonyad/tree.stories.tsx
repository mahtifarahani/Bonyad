import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  createTreeController,
  Tree,
  TreeGroup,
  TreeItem,
  type TreeItemData,
  TreeItemLabel,
  TreeItems,
} from '@bonyad/ui/tree'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  IconBuildingStore,
  IconFolder,
  IconFolderOpen,
} from '@tabler/icons-react'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Tree',
  component: Tree,
  decorators: [(Story) => <div className="w-full max-w-xs p-4">{Story()}</div>],
} satisfies Meta<typeof Tree>

export default meta
type Story = StoryObj<typeof meta>

const CATEGORIES: TreeItemData[] = [
  {
    value: 'home',
    label: 'خانه و آشپزخانه',
    children: [
      {
        value: 'kitchen',
        label: 'لوازم آشپزخانه',
        children: [
          { value: 'pots', label: 'قابلمه و تابه' },
          { value: 'cups', label: 'لیوان و ماگ' },
        ],
      },
      { value: 'lighting', label: 'روشنایی' },
    ],
  },
  {
    value: 'digital',
    label: 'کالای دیجیتال',
    children: [
      { value: 'headphones', label: 'هدفون' },
      { value: 'chargers', label: 'شارژر و کابل' },
    ],
  },
  { value: 'books', label: 'کتاب' },
  { value: 'archive', label: 'بایگانی‌شده', disabled: true },
]

const COUNTS: Record<string, string> = {
  home: '۱۲۴',
  kitchen: '۸۶',
  pots: '۴۰',
  cups: '۴۶',
  lighting: '۳۸',
  digital: '۵۷',
  headphones: '۲۱',
  chargers: '۳۶',
  books: '۹',
  archive: '۰',
}

function CategoryRows({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value} disabled={item.disabled}>
      <TreeItemLabel>
        {({ expanded }) => (
          <>
            {item.children &&
              (expanded ? (
                <IconFolderOpen className="text-muted-foreground" />
              ) : (
                <IconFolder className="text-muted-foreground" />
              ))}
            {/* The space keeps the name and the count apart for screen readers. */}
            {item.label}{' '}
            <span className="ms-auto text-xs text-muted-foreground">
              {COUNTS[item.value]}
            </span>
          </>
        )}
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <CategoryRows items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ))
}

export const Categories: Story = {
  render: function CategoriesStory() {
    const [category, setCategory] = useState<string | null>('cups')
    return (
      <Tree
        aria-label="دسته‌های کالا"
        items={CATEGORIES}
        defaultExpanded={['home', 'kitchen']}
        value={category}
        onValueChange={setCategory}
      >
        <CategoryRows items={CATEGORIES} />
      </Tree>
    )
  },
}

const PERMISSIONS: TreeItemData[] = [
  {
    value: 'orders',
    label: 'سفارش‌ها',
    children: [
      { value: 'orders.view', label: 'دیدن سفارش‌ها' },
      { value: 'orders.edit', label: 'ویرایش و لغو' },
      { value: 'orders.refund', label: 'بازگرداندن وجه' },
    ],
  },
  {
    value: 'products',
    label: 'کالاها',
    children: [
      { value: 'products.view', label: 'دیدن کالاها' },
      { value: 'products.price', label: 'تغییر قیمت' },
    ],
  },
  { value: 'reports', label: 'گزارش‌های مالی' },
  { value: 'settings', label: 'تنظیمات فروشگاه', disabled: true },
]

export const Permissions: Story = {
  render: function PermissionsStory() {
    const [granted, setGranted] = useState([
      'orders.view',
      'products.view',
      'products.price',
    ])
    return (
      <Tree
        aria-label="دسترسی‌های نقش پشتیبان"
        items={PERMISSIONS}
        mode="none"
        checkable
        defaultExpanded={['orders', 'products']}
        checked={granted}
        onCheckedChange={setGranted}
      />
    )
  },
}

export const MultipleSelection: Story = {
  render: function MultipleStory() {
    const [tree] = useState(() => createTreeController())
    return (
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Button variant="outline" size="xs" onClick={() => tree.expandAll()}>
            باز کردن همه
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={() => tree.collapseAll()}
          >
            بستن همه
          </Button>
        </div>
        <Tree
          aria-label="دسته‌های تخفیف‌دار"
          items={CATEGORIES}
          controller={tree}
          mode="multiple"
          expandOnPress={false}
          defaultExpanded={['digital']}
          defaultValue={['headphones', 'books']}
        />
      </div>
    )
  },
}

const REGIONS = [
  { value: 'tehran', label: 'تهران' },
  { value: 'isfahan', label: 'اصفهان' },
  { value: 'fars', label: 'فارس' },
]

const BRANCHES: Record<string, TreeItemData[]> = {
  tehran: [
    { value: 'tehran-1', label: 'شعبهٔ ونک' },
    { value: 'tehran-2', label: 'شعبهٔ تجریش' },
  ],
  isfahan: [{ value: 'isfahan-1', label: 'شعبهٔ چهارباغ' }],
}

export const FromServer: Story = {
  render: function FromServerStory() {
    const [loaded, setLoaded] = useState<Record<string, TreeItemData[]>>({
      tehran: BRANCHES.tehran,
    })
    return (
      <Tree
        aria-label="شعبه‌ها"
        mode="none"
        defaultExpanded={['tehran']}
        loadChildren={async (value) => {
          await new Promise((resolve) => setTimeout(resolve, 600))
          const branches = BRANCHES[value]
          if (!branches) throw new Error('The server did not answer')
          setLoaded((before) => ({ ...before, [value]: branches }))
        }}
      >
        {REGIONS.map((region) => (
          <TreeItem key={region.value} value={region.value} branch>
            <TreeItemLabel>
              {({ failed }) => (
                <>
                  <IconBuildingStore className="text-muted-foreground" />
                  {region.label}
                  {failed && (
                    <Badge variant="destructive" className="ms-auto">
                      بارگذاری نشد
                    </Badge>
                  )}
                </>
              )}
            </TreeItemLabel>
            {loaded[region.value] && (
              <TreeGroup>
                <TreeItems items={loaded[region.value]} />
              </TreeGroup>
            )}
          </TreeItem>
        ))}
      </Tree>
    )
  },
}
