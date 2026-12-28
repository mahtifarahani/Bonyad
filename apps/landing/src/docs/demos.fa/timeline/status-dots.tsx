import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@bonyad/ui/timeline'

export default function TimelineStatusDots() {
  return (
    <Timeline aria-label="گزارش امنیتی" className="w-full max-w-md">
      <TimelineItem status="current">
        <TimelineMarker color="destructive" />
        <TimelineConnector />
        <TimelineTitle>تلاش ناموفق برای ورود</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          رمز عبور نادرست از مرورگر دسکتاپ.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="warning" />
        <TimelineConnector />
        <TimelineTitle>تعویض کلید API</TimelineTitle>
        <TimelineTime dateTime="2026-11-27" />
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="success" />
        <TimelineConnector />
        <TimelineTitle>فعال‌سازی ورود دومرحله‌ای</TimelineTitle>
        <TimelineTime dateTime="2026-11-20" />
      </TimelineItem>
    </Timeline>
  )
}
