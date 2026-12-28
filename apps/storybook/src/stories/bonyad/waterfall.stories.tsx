import { Badge } from '@bonyad/ui/badge'
import { useLocale } from '@bonyad/ui/locale'
import {
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  type WaterfallData,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
} from '@bonyad/ui/waterfall'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const TRACE: WaterfallData = [
  {
    value: 'checkout',
    label: 'POST /checkout',
    start: 0,
    duration: 920,
    children: [
      { value: 'auth', label: 'auth.verify', start: 12, duration: 64 },
      {
        value: 'cart',
        label: 'cart.load',
        start: 80,
        duration: 310,
        children: [
          { value: 'carts', label: 'db.query carts', start: 96, duration: 140 },
          {
            value: 'prices',
            label: 'pricing.quote',
            start: 240,
            duration: 136,
          },
        ],
      },
      {
        value: 'payment',
        label: 'payments.charge',
        start: 400,
        duration: 470,
        children: [
          { value: 'fraud', label: 'fraud.score', start: 410, duration: 120 },
          {
            value: 'gateway',
            label: 'gateway.capture',
            start: 540,
            duration: 310,
          },
        ],
      },
      { value: 'email', label: 'email.enqueue', start: 880, duration: 30 },
    ],
  },
]

const FAILED = new Set(['gateway'])

const meta = {
  title: 'Bonyad/Waterfall',
  component: Waterfall,
  args: { items: TRACE },
  decorators: [
    (Story) => <div className="w-full max-w-3xl p-4">{Story()}</div>,
  ],
} satisfies Meta<typeof Waterfall>

export default meta
type Story = StoryObj<typeof meta>

export const RequestTrace: Story = {
  render: function RequestTraceStory() {
    const { formatNumber } = useLocale()
    const [expanded, setExpanded] = useState(['checkout', 'payment'])
    const [span, setSpan] = useState<string | null>('fraud')
    return (
      <Waterfall
        aria-label="ردیابی ثبت سفارش"
        items={TRACE}
        expanded={expanded}
        onExpandedChange={setExpanded}
        value={span}
        onValueChange={setSpan}
        className="grid-cols-[minmax(8rem,13rem)_auto_auto_minmax(0,1fr)] max-md:grid-cols-[minmax(8rem,11rem)_minmax(0,1fr)]"
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>بخش</WaterfallColumnHeader>
          <WaterfallColumnHeader className="max-md:hidden">
            نتیجه
          </WaterfallColumnHeader>
          <WaterfallColumnHeader className="max-md:hidden">
            مدت
          </WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="خط زمان">
            <WaterfallAxis maxTicks={4} />
            <WaterfallMark time={800}>سقف مجاز</WaterfallMark>
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {visibleWaterfallRows(TRACE, expanded).map(({ item }) => {
          const failed = FAILED.has(item.value)
          return (
            <WaterfallRow key={item.value} value={item.value}>
              <WaterfallRowHeader>{item.label}</WaterfallRowHeader>
              <WaterfallCell className="max-md:hidden">
                <Badge
                  variant="secondary"
                  color={failed ? 'destructive' : 'success'}
                >
                  {failed ? 'ناموفق' : 'موفق'}
                </Badge>
              </WaterfallCell>
              <WaterfallCell className="max-md:hidden">
                {formatNumber(item.duration, {
                  style: 'unit',
                  unit: 'millisecond',
                })}
              </WaterfallCell>
              <WaterfallBar
                className={failed ? 'before:bg-destructive' : undefined}
              />
            </WaterfallRow>
          )
        })}
      </Waterfall>
    )
  },
}

const REQUESTS: WaterfallData = [
  { value: 'page', label: '/orders', start: 0, duration: 182 },
  { value: 'styles', label: 'app.css', start: 190, duration: 96 },
  { value: 'script', label: 'app.js', start: 192, duration: 410 },
  { value: 'user', label: '/api/me', start: 610, duration: 120 },
  { value: 'orders', label: '/api/orders?page=1', start: 740, duration: 890 },
  { value: 'photo', label: 'avatar.png', start: 860, duration: 150 },
]

export const FlatRequests: Story = {
  render: () => (
    <Waterfall aria-label="درخواست‌های صفحهٔ سفارش‌ها" items={REQUESTS}>
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>درخواست</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label="خط زمان">
          <WaterfallAxis maxTicks={3} />
          <WaterfallMark time={620}>صفحه آماده شد</WaterfallMark>
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {REQUESTS.map(({ value, label }) => (
        <WaterfallRow key={value} value={value}>
          <WaterfallRowHeader>{label}</WaterfallRowHeader>
          <WaterfallBar />
        </WaterfallRow>
      ))}
    </Waterfall>
  ),
}

export const FromData: Story = {
  render: () => (
    <Waterfall
      aria-label="ردیابی ثبت سفارش"
      items={TRACE}
      defaultExpanded={['checkout']}
    />
  ),
}
