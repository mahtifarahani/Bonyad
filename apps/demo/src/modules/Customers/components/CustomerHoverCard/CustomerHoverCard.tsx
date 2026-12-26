import { useState } from 'react'

import { useRavandStrings } from '@bonyad/ravand/app'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@bonyad/ui/hover-card'
import { Separator } from '@bonyad/ui/separator'
import { Skeleton } from '@bonyad/ui/skeleton'
import { IconMail, IconMapPin } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { customerQuery } from '../../api'
import {
  CUSTOMER_TIER_LABELS_BY_LOCALE,
  CUSTOMER_TIER_VARIANTS,
} from '../../constants'
import { customerCity, customerName, customerText } from '../../messages'
import { customerInitials } from '../CustomersTable'

interface CustomerHoverCardProps {
  customerId: string
  name: string
  className?: string
}

/** A link to a customer's page with a live hover-card summary of their profile and lifetime spend. */
export function CustomerHoverCard({
  customerId,
  name,
  className,
}: CustomerHoverCardProps) {
  const [open, setOpen] = useState(false)
  const { locale } = useDemoLocale()
  const strings = useRavandStrings()
  const t = customerText(locale)

  const customer = useQuery({
    ...customerQuery(customerId),
    enabled: open && Boolean(customerId),
  })

  if (!customerId) {
    return <span className={className}>{name}</span>
  }

  return (
    <HoverCard open={open} onOpenChange={setOpen}>
      <HoverCardTrigger
        render={
          <Link
            to="/customers/$id"
            params={{ id: customerId }}
            className={cn(
              'font-medium text-foreground underline-offset-4 hover:underline focus-visible:rounded-xs focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
              className,
            )}
          />
        }
      >
        {name}
      </HoverCardTrigger>
      <HoverCardContent className="w-72" align="start">
        {customer.isPending ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex flex-1 flex-col gap-1.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
            </div>
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        ) : customer.data ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarFallback>
                  {customerInitials(customerName(customer.data, locale))}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate font-semibold">
                  {customerName(customer.data, locale)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={CUSTOMER_TIER_VARIANTS[customer.data.tier]}>
                    {CUSTOMER_TIER_LABELS_BY_LOCALE[locale][customer.data.tier]}
                  </Badge>
                  <Badge
                    variant="secondary"
                    color={customer.data.active ? 'success' : 'secondary'}
                  >
                    {customer.data.active ? t.activeBadge : t.inactiveBadge}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <IconMail className="size-3.5 shrink-0" aria-hidden />
                <span dir="ltr" className="truncate">
                  {customer.data.email}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <IconMapPin className="size-3.5 shrink-0" aria-hidden />
                <span>{customerCity(customer.data, locale)}</span>
              </div>
            </div>

            <Separator />

            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{t.ordersCount}</dt>
                <dd className="font-semibold tabular-nums">
                  {strings.formatNumber(customer.data.ordersCount)}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="text-muted-foreground">{t.totalSpent}</dt>
                <dd className="font-semibold tabular-nums">
                  {strings.formatMoney(customer.data.totalSpent)}
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">{name}</span>
        )}
      </HoverCardContent>
    </HoverCard>
  )
}
