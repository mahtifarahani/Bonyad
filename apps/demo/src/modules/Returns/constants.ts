import type { ReturnReasonCategory, ReturnStatus } from './types'

export const RETURN_STATUS_COLORS: Record<
  ReturnStatus,
  'warning' | 'success' | 'destructive'
> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'destructive',
}

export const RETURN_STATUS_LABELS = {
  fa: {
    pending: 'در انتظار بررسی',
    approved: 'تأیید شده',
    rejected: 'رد شده',
  },
  en: {
    pending: 'Pending review',
    approved: 'Approved',
    rejected: 'Rejected',
  },
} as const satisfies Record<'fa' | 'en', Record<ReturnStatus, string>>

export const RETURN_REASON_LABELS = {
  fa: {
    damaged: 'آسیب‌دیدگی در ارسال یا نقص فنی',
    wrong_item: 'ارسال کالای اشتباه یا کسری',
    not_as_described: 'مغایرت با مشخصات صفحهٔ محصول',
    changed_mind: 'انصراف از خرید',
  },
  en: {
    damaged: 'Damaged in transit or defective',
    wrong_item: 'Wrong or missing item',
    not_as_described: 'Not as described',
    changed_mind: 'Changed mind',
  },
} as const satisfies Record<'fa' | 'en', Record<ReturnReasonCategory, string>>
