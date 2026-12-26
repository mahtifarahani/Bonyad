import { useRavandStrings } from '@bonyad/ravand/app'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import { Badge } from '@bonyad/ui/badge'
import { Card, CardContent } from '@bonyad/ui/card'
import {
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconCreditCard,
  IconTruckDelivery,
} from '@tabler/icons-react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { cn } from 'tailwind-variants'

import { orderQuery } from '../../../../api'
import {
  getOrderStatusLabels,
  ORDER_STATUS_COLORS,
} from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'

const route = getRouteApi('/(app)/orders/$id/')

const STEPS = [
  { status: 'pending', icon: IconClock },
  { status: 'paid', icon: IconCreditCard },
  { status: 'shipped', icon: IconTruckDelivery },
] as const

/** The summary tab: the fulfilment progress and the order's main facts. */
export function OrderSummary() {
  const { id } = route.useParams()
  const { data: order } = useSuspenseQuery(orderQuery(id))
  const { formatMoney, formatDate, formatNumber } = useRavandStrings()
  const { locale, t } = useOrdersMessages()
  const en = locale === 'en'
  const currentStep = STEPS.findIndex((step) => step.status === order.status)
  const note = en ? (order.noteEn ?? order.note) : order.note
  const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0)

  const facts = [
    [
      t.fields.code,
      <span key="code" dir="ltr">
        {order.code}
      </span>,
    ],
    [
      t.fields.customer,
      en ? (order.customerEn ?? order.customer) : order.customer,
    ],
    [
      t.fields.status,
      <Badge
        key="status"
        variant="secondary"
        color={ORDER_STATUS_COLORS[order.status]}
      >
        {getOrderStatusLabels(locale)[order.status]}
      </Badge>,
    ],
    [t.fields.total, formatMoney(order.total)],
    [t.fields.createdAt, formatDate(order.createdAt)],
    [t.fields.itemsCount, formatNumber(itemsCount)],
    ...(note ? [[t.fields.note, note] as const] : []),
  ] as const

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
          <CardContent>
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
                      <Icon className="size-4" />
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
      <Card>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            {facts.map(([term, detail]) => (
              <div key={term} className="flex flex-col gap-1">
                <dt className="text-sm text-muted-foreground">{term}</dt>
                <dd className="font-medium">{detail}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
