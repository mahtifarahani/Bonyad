import { useRavandStrings } from '@bonyad/ravand/app'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Avatar, AvatarFallback } from '@bonyad/ui/avatar'
import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { useLocale } from '@bonyad/ui/locale'
import { Separator } from '@bonyad/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@bonyad/ui/table'
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCreditCard,
  IconHash,
  IconMapPin,
  IconTruckDelivery,
  IconWallet,
} from '@tabler/icons-react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { CustomerHoverCard } from '@/modules/Customers/components/CustomerHoverCard'
import { customerInitials } from '@/modules/Customers/components/CustomersTable'
import { useDemoLocale } from '@/modules/Panel/i18n'

import { orderQuery } from '../../../../api'
import {
  getOrderStatusLabels,
  getPaymentMethodLabels,
  ORDER_STATUS_COLORS,
} from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'
import { OrderTimeline } from '../OrderTimeline'

const route = getRouteApi('/(app)/orders/$id/')

const STEPS = [
  { status: 'pending', icon: IconClock },
  { status: 'paid', icon: IconCreditCard },
  { status: 'shipped', icon: IconTruckDelivery },
] as const

/** The summary tab: state leads, wide items + activity column, and side customer + delivery column. */
export function OrderSummary() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const { formatMoney, formatDate, formatNumber } = useRavandStrings()
  const { formatRelative } = useLocale()
  const { isRtl } = useDemoLocale()
  const { locale, t } = useOrdersMessages()
  const en = locale === 'en'
  const currentStep = STEPS.findIndex((step) => step.status === order.status)
  const note = en ? (order.noteEn ?? order.note) : order.note
  const customerName = en
    ? (order.customerEn ?? order.customer)
    : order.customer
  const address = en ? order.addressEn : order.address
  const itemsSubtotal = order.items.reduce(
    (sum, item) => sum + item.price * item.qty,
    0,
  )
  const ArrowIcon = isRtl ? IconArrowLeft : IconArrowRight

  return (
    <div className="flex flex-col gap-4">
      {order.status === 'cancelled' ? (
        <Alert variant="destructive">
          <IconAlertTriangle />
          <AlertTitle>{t.detail.cancelledTitle}</AlertTitle>
          {note && <AlertDescription>{note}</AlertDescription>}
        </Alert>
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant="secondary"
                color={ORDER_STATUS_COLORS[order.status]}
              >
                {getOrderStatusLabels(locale)[order.status]}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {t.detail.placedRelative(formatRelative(order.createdAt))}
              </span>
            </div>
            <ol aria-label={t.detail.progress} className="flex items-center">
              {STEPS.map((step, index) => {
                // A shipped order has finished every step.
                const done = index < currentStep || order.status === 'shipped'
                const current = index === currentStep && !done
                const Icon = done ? IconCheck : step.icon
                return (
                  <li
                    key={step.status}
                    aria-current={current ? 'step' : undefined}
                    className={cn(
                      'flex items-center gap-2',
                      index < STEPS.length - 1 && 'flex-1',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full border',
                        done &&
                          'border-primary bg-primary text-primary-foreground',
                        current && 'border-primary bg-primary/10 text-primary',
                        !done && !current && 'bg-muted text-muted-foreground',
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span
                      className={cn(
                        'text-sm',
                        current ? 'font-medium' : 'text-muted-foreground',
                      )}
                    >
                      {t.steps[step.status]}
                    </span>
                    {index < STEPS.length - 1 && (
                      <span
                        aria-hidden
                        className={cn(
                          'mx-2 h-px flex-1',
                          done ? 'bg-primary' : 'bg-border',
                        )}
                      />
                    )}
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>{t.detail.itemsCard}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {order.items.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  {t.detail.itemsEmpty}
                </p>
              ) : (
                <>
                  <ul className="divide-y divide-border/70 sm:hidden">
                    {order.items.map((item) => (
                      <li
                        key={item.productId}
                        className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-sm font-medium">
                            {en ? item.nameEn : item.name}
                          </span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {formatNumber(item.qty)} × {formatMoney(item.price)}
                          </span>
                        </div>
                        <span className="shrink-0 text-sm font-semibold tabular-nums">
                          {formatMoney(item.price * item.qty)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="hidden overflow-x-auto sm:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t.fields.itemName}</TableHead>
                          <TableHead className="text-end">
                            {t.fields.unitPrice}
                          </TableHead>
                          <TableHead className="text-end">
                            {t.fields.qty}
                          </TableHead>
                          <TableHead className="text-end">
                            {t.fields.lineTotal}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {order.items.map((item) => (
                          <TableRow key={item.productId}>
                            <TableCell className="font-medium">
                              {en ? item.nameEn : item.name}
                            </TableCell>
                            <TableCell className="text-end tabular-nums">
                              {formatMoney(item.price)}
                            </TableCell>
                            <TableCell className="text-end tabular-nums">
                              {formatNumber(item.qty)}
                            </TableCell>
                            <TableCell className="text-end font-medium tabular-nums">
                              {formatMoney(item.price * item.qty)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}

              <Separator />

              <dl className="ms-auto flex w-full max-w-xs flex-col gap-2 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">{t.fields.subtotal}</dt>
                  <dd className="tabular-nums">{formatMoney(itemsSubtotal)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {t.fields.shippingFee}
                  </dt>
                  <dd className="tabular-nums">
                    {formatMoney(order.shippingFee)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t pt-2 text-base font-semibold">
                  <dt>{t.fields.total}</dt>
                  <dd className="tabular-nums">{formatMoney(order.total)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.detail.activityCard}</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline order={order} />
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>{t.detail.customerCard}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {customerInitials(customerName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col">
                  <CustomerHoverCard
                    customerId={order.customerId}
                    name={customerName}
                    className="truncate text-sm font-semibold"
                  />
                </div>
              </div>
              {order.customerId && (
                <Link
                  to="/customers/$id"
                  params={{ id: order.customerId }}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'sm',
                    className: 'w-full justify-between',
                  })}
                >
                  <span>{t.detail.viewCustomer}</span>
                  <ArrowIcon className="size-4" aria-hidden />
                </Link>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.detail.deliveryCard}</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3.5 text-sm">
                <li className="flex items-start gap-2.5">
                  <IconHash
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {t.fields.code}
                    </span>
                    <span dir="ltr" className="font-mono font-medium">
                      {order.code}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <IconCalendar
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {t.fields.createdAt}
                    </span>
                    <span className="font-medium">
                      {formatDate(order.createdAt)}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <IconWallet
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {t.fields.paymentMethod}
                    </span>
                    <span className="font-medium">
                      {getPaymentMethodLabels(locale)[order.paymentMethod]}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-2.5">
                  <IconMapPin
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-muted-foreground">
                      {t.fields.address}
                    </span>
                    <span className="font-medium">{address}</span>
                  </div>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
