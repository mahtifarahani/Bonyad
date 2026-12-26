import { useState } from 'react'
import { useLocale } from '@bonyad/ui/locale'
import {
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallRow,
  WaterfallRowHeader,
} from '@bonyad/ui/waterfall'

const trace = [
  {
    value: 'checkout',
    label: 'POST /checkout',
    start: 0,
    duration: 920,
    children: [
      { value: 'auth', label: 'auth.verify', start: 12, duration: 64 },
      { value: 'cart', label: 'cart.load', start: 80, duration: 310 },
      { value: 'payment', label: 'payment.charge', start: 400, duration: 470 },
    ],
  },
]

export default function WaterfallNested() {
  const { formatNumber } = useLocale()
  const [expanded, setExpanded] = useState(['checkout'])

  return (
    <Waterfall
      aria-label="Checkout"
      items={trace}
      expanded={expanded}
      onExpandedChange={setExpanded}
      className="grid-cols-[minmax(8rem,12rem)_auto_minmax(0,1fr)]"
    >
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>Step</WaterfallColumnHeader>
        <WaterfallColumnHeader>Duration</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label="Time">
          <WaterfallAxis maxTicks={4} />
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {visibleWaterfallRows(trace, expanded).map(({ item }) => (
        <WaterfallRow key={item.value} value={item.value}>
          <WaterfallRowHeader>{item.label}</WaterfallRowHeader>
          <WaterfallCell>
            {formatNumber(item.duration, {
              style: 'unit',
              unit: 'millisecond',
            })}
          </WaterfallCell>
          <WaterfallBar />
        </WaterfallRow>
      ))}
    </Waterfall>
  )
}
