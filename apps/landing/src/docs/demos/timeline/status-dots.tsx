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
    <Timeline aria-label="Security log" className="w-full max-w-md">
      <TimelineItem status="current">
        <TimelineMarker color="destructive" />
        <TimelineConnector />
        <TimelineTitle>Failed sign-in attempt</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          Wrong password from desktop browser.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="warning" />
        <TimelineConnector />
        <TimelineTitle>API key rotated</TimelineTitle>
        <TimelineTime dateTime="2026-11-27" />
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="success" />
        <TimelineConnector />
        <TimelineTitle>Two-factor enabled</TimelineTitle>
        <TimelineTime dateTime="2026-11-20" />
      </TimelineItem>
    </Timeline>
  )
}
