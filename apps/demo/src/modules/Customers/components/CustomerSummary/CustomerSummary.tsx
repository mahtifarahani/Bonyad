import { useRavandStrings } from '@bonyad/ravand/app'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { IconMail, IconMapPin, IconPhone } from '@tabler/icons-react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customerQuery } from '../../api'
import {
  CUSTOMER_TIER_LABELS_BY_LOCALE,
  CUSTOMER_TIER_VARIANTS,
} from '../../constants'
import {
  customerCity,
  customerName,
  customerNotes,
  customerText,
} from '../../messages'
import { customerInitials } from '../CustomersTable/columns'

const route = getRouteApi('/(app)/customers/$id/')

/** The overview tab: the customer's profile, contact details, lifetime stats and notes. */
export function CustomerSummary() {
  const { id } = route.useParams()
  const { data: customer } = useSuspenseQuery(customerQuery(id))
  const { locale } = useDemoLocale()
  const t = customerText(locale)
  const strings = useRavandStrings()
  const name = customerName(customer, locale)
  const notes = customerNotes(customer, locale)

  const contact = [
    { Icon: IconMail, value: customer.email, ltr: true },
    { Icon: IconPhone, value: customer.phone, ltr: true },
    { Icon: IconMapPin, value: customerCity(customer, locale), ltr: false },
  ] as const
  const stats = [
    [t.ordersCount, strings.formatNumber(customer.ordersCount)],
    [t.totalSpent, strings.formatMoney(customer.totalSpent)],
    [t.joinedAt, strings.formatDate(customer.joinedAt)],
  ] as const

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-wrap items-center gap-4">
          <Avatar size="lg">
            <AvatarFallback>{customerInitials(name)}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="text-lg font-semibold">{name}</span>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={CUSTOMER_TIER_VARIANTS[customer.tier]}>
                {CUSTOMER_TIER_LABELS_BY_LOCALE[locale][customer.tier]}
              </Badge>
              <Badge
                variant="secondary"
                color={customer.active ? 'success' : 'secondary'}
              >
                {customer.active ? t.activeBadge : t.inactiveBadge}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t.contact}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-3">
              {contact.map(({ Icon, value, ltr }) => (
                <li key={value} className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" aria-hidden />
                  <span dir={ltr ? 'ltr' : undefined}>{value}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.lifetime}</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-3">
              {stats.map(([term, detail]) => (
                <div key={term} className="flex flex-col gap-1">
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd className="font-medium tabular-nums">{detail}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.notes}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className={notes ? undefined : 'text-muted-foreground'}>
            {notes || t.noNotes}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
