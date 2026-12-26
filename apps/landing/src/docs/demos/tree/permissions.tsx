import { useState } from 'react'
import { Tree } from '@bonyad/ui/tree'

const permissions = [
  {
    value: 'orders',
    label: 'Orders',
    children: [
      { value: 'orders.view', label: 'View orders' },
      { value: 'orders.edit', label: 'Edit and cancel' },
      { value: 'orders.refund', label: 'Refund' },
    ],
  },
  { value: 'reports', label: 'Financial reports' },
]

export default function TreePermissions() {
  const [granted, setGranted] = useState(['orders.view'])

  return (
    <Tree
      aria-label="Permissions"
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
