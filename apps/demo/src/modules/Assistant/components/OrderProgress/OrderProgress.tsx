import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { useLocale } from '@bonyad/ui/locale'
import {
  Timeline,
  TimelineConnector,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@bonyad/ui/timeline'
import { IconCheck } from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import {
  getOrderStatusLabels,
  ORDER_STATUS_COLORS,
} from '@/modules/Orders/constants'
import type { Order } from '@/modules/Orders/types'

import { useAssistantMessages } from '../../messages'

const STEPS = ['pending', 'paid', 'shipped'] as const

export interface OrderProgressProps {
  order: Order
}

/** One order as the assistant shows it: its status, how far it is, and a link to its page. */
export function OrderProgress({ order }: OrderProgressProps) {
  const { locale, t } = useAssistantMessages()
  const { formatMoney, formatDigits } = useLocale()
  const reached = STEPS.findIndex((step) => step === order.status)
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>
          <bdi>{formatDigits(order.code)}</bdi>
        </CardTitle>
        <CardDescription>
          {formatMoney(order.total, {
            unit: locale === 'en' ? 'Toman' : undefined,
          })}
        </CardDescription>
        <CardAction>
          <Badge variant="secondary" color={ORDER_STATUS_COLORS[order.status]}>
            {getOrderStatusLabels(locale)[order.status]}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        {reached < 0 ? (
          <p className="text-muted-foreground">{t.cancelled}</p>
        ) : (
          <Timeline aria-label={t.progress}>
            {STEPS.map((step, index) => {
              const done = index <= reached
              return (
                <TimelineItem
                  key={step}
                  status={
                    index === reached
                      ? 'current'
                      : done
                        ? 'complete'
                        : 'upcoming'
                  }
                >
                  <TimelineMarker color={done ? 'success' : 'default'}>
                    {done && <IconCheck aria-hidden="true" />}
                  </TimelineMarker>
                  <TimelineConnector />
                  <TimelineTitle>{t.steps[step]}</TimelineTitle>
                  {index === 0 && <TimelineTime dateTime={order.createdAt} />}
                </TimelineItem>
              )
            })}
          </Timeline>
        )}
        <Link
          to="/orders/$id"
          params={{ id: order.id }}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          {t.openOrder}
        </Link>
      </CardContent>
    </Card>
  )
}
