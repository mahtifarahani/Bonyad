import { createAppColumnHelper } from '@bonyad/ravand/table'

import type { Coupon } from '@/mock-api'

import { COUPON_STATUS_LABELS, COUPON_STATUS_VARIANTS } from '../../constants'

const col = createAppColumnHelper<Coupon>()

export const couponColumns = col.columns([
  col.accessor('code', { header: 'کد', cell: ({ cell }) => <cell.LtrCell /> }),
  col.accessor('title', {
    header: 'عنوان',
    cell: ({ cell }) => <cell.TextCell />,
  }),
  col.accessor('status', {
    header: 'وضعیت',
    cell: ({ cell }) => (
      <cell.StatusCell
        labels={COUPON_STATUS_LABELS}
        variants={COUPON_STATUS_VARIANTS}
      />
    ),
  }),
  col.accessor('discount', {
    header: 'مبلغ تخفیف',
    cell: ({ cell }) => <cell.MoneyCell />,
  }),
  col.accessor('createdAt', {
    header: 'تاریخ ایجاد',
    cell: ({ cell }) => <cell.DateCell />,
  }),
])
