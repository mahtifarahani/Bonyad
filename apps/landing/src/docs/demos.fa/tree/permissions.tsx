import { useState } from 'react'
import { Tree } from '@bonyad/ui/tree'

const permissions = [
  {
    value: 'orders',
    label: 'سفارش‌ها',
    children: [
      { value: 'orders.view', label: 'دیدن سفارش‌ها' },
      { value: 'orders.edit', label: 'ویرایش و لغو' },
      { value: 'orders.refund', label: 'بازگرداندن وجه' },
    ],
  },
  { value: 'reports', label: 'گزارش‌های مالی' },
]

export default function TreePermissions() {
  const [granted, setGranted] = useState(['orders.view'])

  return (
    <Tree
      aria-label="دسترسی‌ها"
      className="max-w-64"
      items={permissions}
      mode="none"
      checkable
      defaultExpanded={['orders']}
      checked={granted}
      onCheckedChange={setGranted}
    />
  )
}
