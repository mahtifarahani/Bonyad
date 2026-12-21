import { createAppColumnHelper, selectColumn } from '@bonyad/ravand/table'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'

import type { Locale } from '@/modules/Panel/i18n'

import {
  CUSTOMER_TIER_LABELS_BY_LOCALE,
  CUSTOMER_TIER_VARIANTS,
} from '../../constants'
import { customerCity, customerMessages, customerName } from '../../messages'
import type { Customer } from '../../types'
import { CustomerRowActions } from '../CustomerRowActions/CustomerRowActions'

const col = createAppColumnHelper<Customer>()

/** Up to two initials of the (locale's) name, for the avatar. */
export const customerInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')

/** The table's columns in the locale; build them with `useMemo(() => …, [locale])`. */
export function getCustomerColumns(locale: Locale) {
  const t = customerMessages[locale]
  return col.columns([
    selectColumn<Customer>(),
    col.accessor((customer) => customerName(customer, locale), {
      id: 'name',
      header: t.customer,
      cell: ({ row }) => {
        const customer = row.original
        const name = customerName(customer, locale)
        return (
          <div className="flex items-center gap-3">
            <Avatar size="sm">
              <AvatarFallback>{customerInitials(name)}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-medium">{name}</span>
              <span
                className="truncate text-xs text-muted-foreground"
                dir="ltr"
              >
                {customer.email}
              </span>
            </div>
          </div>
        )
      },
      meta: { label: t.customer, card: 'title' },
    }),
    col.accessor((customer) => customerCity(customer, locale), {
      id: 'city',
      header: t.city,
      cell: ({ cell }) => <cell.TextCell />,
      meta: { label: t.city, card: 'subtitle' },
    }),
    col.accessor('tier', {
      header: t.tier,
      cell: ({ cell }) => (
        <cell.StatusCell
          labels={CUSTOMER_TIER_LABELS_BY_LOCALE[locale]}
          variants={CUSTOMER_TIER_VARIANTS}
        />
      ),
      meta: { label: t.tier, card: 'badge' },
    }),
    col.accessor('active', {
      header: t.active,
      cell: ({ cell }) => <cell.BooleanCell />,
      meta: { label: t.active },
    }),
    col.accessor('ordersCount', {
      header: ({ header }) => (
        <header.DataTableColumnHeader title={t.ordersCount} />
      ),
      cell: ({ cell }) => <cell.NumberCell />,
      meta: { label: t.ordersCount },
    }),
    col.accessor('totalSpent', {
      header: ({ header }) => (
        <header.DataTableColumnHeader title={t.totalSpent} />
      ),
      cell: ({ cell }) => <cell.MoneyCell />,
      meta: { label: t.totalSpent },
    }),
    col.accessor('joinedAt', {
      header: ({ header }) => (
        <header.DataTableColumnHeader title={t.joinedAt} />
      ),
      cell: ({ cell }) => <cell.DateCell />,
      meta: { label: t.joinedAt },
    }),
    col.display({
      id: 'actions',
      header: () => <span className="sr-only">{t.actions}</span>,
      enableHiding: false,
      cell: ({ row }) => <CustomerRowActions customer={row.original} />,
    }),
  ])
}
