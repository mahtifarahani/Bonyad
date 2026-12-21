import { tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import { COUPON_STATUS_LABELS, COUPON_STATUSES } from './constants'

export const couponsSearch = tableSearch({
  filters: {
    q: z
      .string()
      .optional()
      .meta({ label: 'جستجو', placeholder: 'کد یا عنوان' }),
    status: z
      .array(z.enum(COUPON_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: COUPON_STATUS_LABELS }),
  },
  pageSize: 10,
})

export type CouponsSearch = z.infer<typeof couponsSearch>
