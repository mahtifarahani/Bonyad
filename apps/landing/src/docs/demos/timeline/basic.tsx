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
    <Timeline aria-label="Order history" className="w-full max-w-md">
      <TimelineItem status="complete">
        <TimelineMarker color="success">
          <IconCheck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Order placed</TimelineTitle>
        <TimelineTime dateTime="2026-11-28" />
        <TimelineDescription>Payment confirmed.</TimelineDescription>
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="success">
          <IconPackage aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Packed</TimelineTitle>
        <TimelineTime dateTime="2026-11-29" />
      </TimelineItem>
      <TimelineItem status="current">
        <TimelineMarker color="info">
          <IconTruck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>Out for delivery</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          Arriving today with the courier.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>Delivered</TimelineTitle>
        <TimelineTime dateTime="2026-12-02" />
      </TimelineItem>
    </Timeline>
  )
}
