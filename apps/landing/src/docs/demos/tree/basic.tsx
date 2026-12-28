import { useState } from 'react'
import { Tree } from '@bonyad/ui/tree'

const categories = [
  {
    value: 'home',
    label: 'Home',
    children: [
      { value: 'kitchen', label: 'Kitchen' },
      { value: 'lighting', label: 'Lighting' },
    ],
  },
  {
    value: 'digital',
    label: 'Electronics',
    children: [{ value: 'headphones', label: 'Headphones' }],
  },
  { value: 'books', label: 'Books' },
]

export default function TreeBasic() {
  const [category, setCategory] = useState<string | null>('kitchen')

  return (
    <Tree
      aria-label="Categories"
      className="max-w-64"
      items={categories}
      defaultExpanded={['home']}
      value={category}
      onValueChange={setCategory}
    />
  )
}
