import type { CouponStatus } from '@/mock-api'

export const COUPON_STATUS_LABELS: Record<CouponStatus, string> = {
  active: 'فعال',
  scheduled: 'زمان‌بندی‌شده',
  expired: 'منقضی',
}

/** Badge variants per status: Bonyad has no status colours. */
export const COUPON_STATUS_VARIANTS = {
  active: 'default',
  scheduled: 'outline',
  expired: 'secondary',
} as const satisfies Record<CouponStatus, string>

export const COUPON_STATUSES = Object.keys(COUPON_STATUS_LABELS) as [
  CouponStatus,
  ...CouponStatus[],
]
