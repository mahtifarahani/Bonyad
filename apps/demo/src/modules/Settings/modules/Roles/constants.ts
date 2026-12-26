import type { Permission } from '../../types'

/** The permissions in the order both views show them. */
export const PERMISSION_GROUPS: ReadonlyArray<{
  key: 'overview' | 'orders' | 'catalog' | 'customers' | 'system'
  permissions: readonly Permission[]
}> = [
  { key: 'overview', permissions: ['dashboard.read', 'reports.read'] },
  {
    key: 'orders',
    permissions: [
      'orders.read',
      'orders.write',
      'returns.read',
      'returns.write',
    ],
  },
  {
    key: 'catalog',
    permissions: [
      'products.read',
      'products.write',
      'discounts.read',
      'discounts.write',
    ],
  },
  { key: 'customers', permissions: ['customers.read', 'customers.write'] },
  {
    key: 'system',
    permissions: [
      'logs.read',
      'settings.read',
      'settings.write',
      'team.read',
      'team.write',
    ],
  },
]
