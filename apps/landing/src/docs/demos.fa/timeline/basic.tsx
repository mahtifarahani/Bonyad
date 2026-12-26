import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from '@bonyad/ui/timeline'
import { IconCheck, IconPackage, IconTruck } from '@tabler/icons-react'

export default function TimelineBasic() {
  return (
    <Timeline aria-label="تاریخچهٔ سفارش" className="w-full max-w-md">
      <TimelineItem status="complete">
        <TimelineMarker color="success">
          <IconCheck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>ثبت سفارش</TimelineTitle>
        <TimelineTime dateTime="2026-11-28" />
        <TimelineDescription>پرداخت آنلاین تأیید شد.</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="success">
          <IconPackage aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>بسته‌بندی در انبار</TimelineTitle>
        <TimelineTime dateTime="2026-11-29" />
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker color="info">
          <IconTruck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>در مسیر تحویل</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          تحویل به پیک برای ارسال امروز.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>تحویل نهایی</TimelineTitle>
        <TimelineTime dateTime="2026-12-02" />
      </TimelineItem>
    </Timeline>
  )
}
