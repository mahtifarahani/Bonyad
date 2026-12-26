import { dateRange, tableSearch } from '@bonyad/ravand/table'
import * as z from 'zod'

import { CUSTOMER_STATUS_LABELS, CUSTOMER_STATUSES } from './constants'
import type { Customer } from './types'

// --- Customers list: the URL contract (validateSearch of /(app)/customers/) ---

export const customersSearch = tableSearch({
  filters: {
    q: z.string().optional().meta({ label: 'جستجو' }),
    status: z
      .array(z.enum(CUSTOMER_STATUSES))
      .optional()
      .meta({ label: 'وضعیت', options: CUSTOMER_STATUS_LABELS }),
    createdAt: dateRange().optional().meta({ label: 'تاریخ ثبت' }),
  },
  sort: ['name', 'createdAt'],
  defaultSort: '-createdAt',
})

export type CustomersSearch = z.infer<typeof customersSearch>

// --- Customer form ---

export const customerFormSchema = z.object({
  name: z.string().min(2, 'نام را وارد کنید'),
  status: z.enum(CUSTOMER_STATUSES),
})

export type CustomerFormValues = z.input<typeof customerFormSchema>

export const emptyCustomerForm: CustomerFormValues = {
  name: '',
  status: 'active',
}

/** Server item → form values. */
export const toCustomerFormValues = ({
  name,
  status,
}: Customer): CustomerFormValues => ({
  name,
  status,
})
