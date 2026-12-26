import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
} from '@bonyad/ui/waterfall'

const requests = [
  { value: 'page', label: '/orders', start: 0, duration: 182 },
  { value: 'script', label: 'app.js', start: 192, duration: 410 },
  { value: 'user', label: '/api/me', start: 610, duration: 120 },
  { value: 'orders', label: '/api/orders', start: 740, duration: 890 },
]

export default function WaterfallBasic() {
  return (
    <Waterfall aria-label="درخواست‌ها" items={requests}>
      <WaterfallHeaderRow>
        <WaterfallColumnHeader>درخواست</WaterfallColumnHeader>
        <WaterfallColumnHeader aria-label="زمان">
          <WaterfallAxis maxTicks={3} />
          <WaterfallMark time={620}>صفحه آماده شد</WaterfallMark>
        </WaterfallColumnHeader>
      </WaterfallHeaderRow>
      {requests.map(({ value, label }) => (
        <WaterfallRow key={value} value={value}>
          <WaterfallRowHeader>{label}</WaterfallRowHeader>
          <WaterfallBar />
        </WaterfallRow>
      ))}
    </Waterfall>
  )
}
