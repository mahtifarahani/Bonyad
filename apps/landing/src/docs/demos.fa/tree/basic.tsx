import { useState } from 'react'
import { Tree } from '@bonyad/ui/tree'

const categories = [
  {
    value: 'home',
    label: 'خانه',
    children: [
      { value: 'kitchen', label: 'آشپزخانه' },
      { value: 'lighting', label: 'روشنایی' },
    ],
  },
  {
    value: 'digital',
    label: 'کالای دیجیتال',
    children: [{ value: 'headphones', label: 'هدفون' }],
  },
  { value: 'books', label: 'کتاب' },
]

export default function TreeBasic() {
  const [category, setCategory] = useState<string | null>('kitchen')

  return (
    <Tree
      aria-label="دسته‌ها"
      className="max-w-64"
      items={categories}
      defaultExpanded={['home']}
      value={category}
      onValueChange={setCategory}
    />
  )
}
