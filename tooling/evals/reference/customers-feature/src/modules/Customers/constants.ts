import type { CustomerStatus } from './types'

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  active: 'فعال',
  inactive: 'غیرفعال',
}

/** Badge variants per status (Bonyad has no status colours). */
export const CUSTOMER_STATUS_VARIANTS = {
  active: 'default',
  inactive: 'outline',
} as const satisfies Record<CustomerStatus, string>

export const CUSTOMER_STATUSES = Object.keys(CUSTOMER_STATUS_LABELS) as [
  CustomerStatus,
  ...CustomerStatus[],
]
