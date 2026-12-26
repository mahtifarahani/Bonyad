import { useRavandStrings } from '@bonyad/ravand/app'
import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@bonyad/ui/timeline'
import {
  IconBan,
  IconCreditCard,
  IconShoppingBag,
  IconTruckDelivery,
} from '@tabler/icons-react'

import { getPaymentMethodLabels } from '../../../../constants'
import { useOrdersMessages } from '../../../../messages'
import type { Order } from '../../../../types'

const EVENTS = {
  pending: { icon: IconShoppingBag, color: 'default' },
  paid: { icon: IconCreditCard, color: 'success' },
  shipped: { icon: IconTruckDelivery, color: 'info' },
  cancelled: { icon: IconBan, color: 'destructive' },
} as const

/** What happened to the order and when, the latest first. */
export function OrderTimeline({ order }: { order: Order }) {
  const { formatNumber } = useRavandStrings()
  const { locale, t } = useOrdersMessages()
  const text = t.detail.activity
  const customer =
    locale === 'en' ? (order.customerEn ?? order.customer) : order.customer
  const note = locale === 'en' ? (order.noteEn ?? order.note) : order.note
  const itemsCount = order.items.reduce((sum, item) => sum + item.qty, 0)
  const details = {
    pending: {
      title: text.placedTitle,
      detail: text.placedDetail(formatNumber(itemsCount)),
      actor: customer,
    },
    paid: {
      title: text.paidTitle,
      detail: text.paidDetail(
        getPaymentMethodLabels(locale)[order.paymentMethod],
      ),
      actor: text.actorGateway,
    },
    shipped: {
      title: text.shippedTitle,
      detail: text.shippedDetail,
      actor: text.actorWarehouse,
    },
    cancelled: {
      title: text.cancelledTitle,
      detail: note,
      actor: text.actorManager,
    },
  }

  return (
    <Timeline aria-label={t.detail.activityCard}>
      {order.history.toReversed().map(({ status, at }) => {
        const { icon: Icon, color } = EVENTS[status]
        const { title, detail, actor } = details[status]
        return (
          <TimelineItem
            key={status}
            status={status === order.status ? 'current' : 'complete'}
          >
            <TimelineMarker color={color}>
              <Icon aria-hidden="true" />
            </TimelineMarker>
            <TimelineConnector />
            <TimelineTitle>{title}</TimelineTitle>
            <TimelineTime
              dateTime={at}
              formatOptions={{ dateStyle: 'medium', timeStyle: 'short' }}
            />
            <TimelineDescription>
              {detail && `${detail} · `}
              {actor}
            </TimelineDescription>
          </TimelineItem>
        )
      })}
    </Timeline>
  )
}
