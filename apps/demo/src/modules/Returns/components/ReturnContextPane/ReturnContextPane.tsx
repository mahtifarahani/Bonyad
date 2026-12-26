import { useRavandStrings } from '@bonyad/ravand/app'
import { useLocale } from '@bonyad/ui/locale'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@bonyad/ui/collapsible'
import { ScrollArea } from '@bonyad/ui/scroll-area'
import { Separator } from '@bonyad/ui/separator'
import { Skeleton } from '@bonyad/ui/skeleton'
import {
  IconArrowLeft,
  IconArrowRight,
  IconChevronDown,
  IconExternalLink,
  IconShoppingBag,
  IconUser,
} from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { useDemoLocale } from '@/modules/Panel/i18n'

import { getReturnsMessages } from '../../messages'
import type { ReturnRequest } from '../../types'

export interface ReturnContextPaneProps {
  request?: ReturnRequest
  isPending: boolean
  onMobileBack?: () => void
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase()
}

export function ReturnContextPane({
  request,
  isPending,
  onMobileBack,
}: ReturnContextPaneProps) {
  const { locale, isRtl } = useDemoLocale()
  const strings = useRavandStrings()
  const { formatDigits } = useLocale()
  const t = getReturnsMessages(locale)
  const BackIcon = isRtl ? IconArrowRight : IconArrowLeft

  if (isPending) {
    return (
      <div className="flex h-full flex-col gap-4 p-4">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-44 w-full rounded-xl" />
      </div>
    )
  }

  if (!request) return null

  const customerName =
    locale === 'en' ? request.customerNameEn : request.customerName
  const city = locale === 'en' ? request.customerCityEn : request.customerCity

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      {onMobileBack && (
        <div className="border-b p-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ms-2"
            onClick={onMobileBack}
          >
            <BackIcon data-icon="inline-start" />
            {t.detail.backToRequest}
          </Button>
        </div>
      )}

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-4 p-4">
          {/* Customer section */}
          <Collapsible defaultOpen className="flex flex-col gap-3">
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-foreground outline-none focus-visible:underline [&[data-panel-open]_svg.chevron]:rotate-180">
              <span className="flex items-center gap-2">
                <IconUser
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
                {t.context.customerTitle}
              </span>
              <IconChevronDown
                className="chevron size-4 text-muted-foreground transition-transform"
                aria-hidden
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {initialsOf(request.customerNameEn)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Link
                      to="/customers/$id"
                      params={{ id: request.customerId }}
                      className="truncate font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                    >
                      {customerName}
                    </Link>
                    <Badge
                      variant="secondary"
                      color={
                        request.customerTier === 'vip' ? 'primary' : undefined
                      }
                      className="h-5 px-2 text-[11px]"
                    >
                      {t.context.tier[request.customerTier]}
                    </Badge>
                  </div>
                  <p
                    dir="ltr"
                    className="truncate text-xs text-muted-foreground"
                  >
                    {request.customerEmail}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/30 p-3 text-xs">
                <div>
                  <dt className="text-muted-foreground">{t.context.city}</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{city}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    {t.context.totalSpent}
                  </dt>
                  <dd className="mt-0.5 font-medium text-foreground tabular-nums">
                    {strings.formatMoney(request.customerTotalSpent)}
                  </dd>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t pt-2">
                  <dt className="text-muted-foreground tabular-nums">
                    {t.context.ordersCount(
                      strings.formatNumber(request.customerOrdersCount),
                    )}
                  </dt>
                  <dd dir="ltr" className="text-muted-foreground tabular-nums">
                    {formatDigits(request.customerPhone)}
                  </dd>
                </div>
              </dl>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                nativeButton={false}
                render={
                  <Link
                    to="/customers/$id"
                    params={{ id: request.customerId }}
                  />
                }
              >
                {t.context.viewCustomer}
                <IconExternalLink data-icon="inline-end" />
              </Button>
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          {/* Order section */}
          <Collapsible defaultOpen className="flex flex-col gap-3">
            <CollapsibleTrigger className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-foreground outline-none focus-visible:underline [&[data-panel-open]_svg.chevron]:rotate-180">
              <span className="flex items-center gap-2">
                <IconShoppingBag
                  className="size-4 text-muted-foreground"
                  aria-hidden
                />
                {t.context.orderTitle}
              </span>
              <IconChevronDown
                className="chevron size-4 text-muted-foreground transition-transform"
                aria-hidden
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-3">
              <dl className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">
                    {t.context.orderTitle}
                  </dt>
                  <dd>
                    <Link
                      to="/orders/$id"
                      params={{ id: request.orderId }}
                      dir="ltr"
                      className="font-mono font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {request.orderCode}
                    </Link>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">
                    {t.context.orderDate}
                  </dt>
                  <dd className="font-medium text-foreground tabular-nums">
                    {strings.formatDate(request.orderDate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">
                    {t.context.paymentMethod}
                  </dt>
                  <dd className="font-medium text-foreground">
                    {t.context.payments[request.orderPaymentMethod]}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 border-t pt-2">
                  <dt className="text-muted-foreground">
                    {t.context.orderTotal} (
                    {t.context.orderItems(
                      strings.formatNumber(request.orderItemsCount),
                    )}
                    )
                  </dt>
                  <dd className="font-semibold text-foreground tabular-nums">
                    {strings.formatMoney(request.orderTotal)}
                  </dd>
                </div>
              </dl>

              <Button
                variant="outline"
                size="sm"
                className="w-full"
                nativeButton={false}
                render={
                  <Link to="/orders/$id" params={{ id: request.orderId }} />
                }
              >
                {t.context.viewOrder}
                <IconExternalLink data-icon="inline-end" />
              </Button>
            </CollapsibleContent>
          </Collapsible>
        </div>
      </ScrollArea>
    </div>
  )
}
