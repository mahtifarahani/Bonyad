import { Badge } from '@bonyad/ui/badge'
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
  IconAlertTriangle,
  IconCheck,
  IconPackage,
  IconTruck,
} from '@tabler/icons-react'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Timeline',
  component: Timeline,
  decorators: [(Story) => <div className="max-w-lg p-6">{Story()}</div>],
} satisfies Meta<typeof Timeline>

export default meta
type Story = StoryObj<typeof meta>

export const OrderHistory: Story = {
  render: () => (
    <Timeline aria-label="تاریخچهٔ سفارش">
      <TimelineItem value="placed" status="complete">
        <TimelineMarker color="success">
          <IconCheck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>ثبت و پرداخت سفارش</TimelineTitle>
        <TimelineTime dateTime="2026-11-28" />
        <TimelineDescription>
          پرداخت آنلاین از درگاه بانکی تأیید شد.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem value="packed" status="complete">
        <TimelineMarker color="success">
          <IconPackage aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>بسته‌بندی در انبار</TimelineTitle>
        <TimelineTime dateTime="2026-11-29" />
        <TimelineDescription>
          ۳ قلم کالا کنترل کیفیت و بسته‌بندی شدند.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem value="delay" status="complete">
        <TimelineMarker color="warning">
          <IconAlertTriangle aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle>تأخیر در تحویل به پست</TimelineTitle>
        <TimelineTime dateTime="2026-11-30" />
        <TimelineDescription>
          به دلیل تکمیل ظرفیت، ارسال به نوبت بعدی منتقل شد.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem value="shipping" status="current">
        <TimelineMarker color="info">
          <IconTruck aria-hidden="true" />
        </TimelineMarker>
        <TimelineConnector />
        <TimelineTitle className="flex items-center gap-2">
          <span>در مسیر تحویل به مشتری</span>
          <Badge variant="secondary" color="info">
            وضعیت فعلی
          </Badge>
        </TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          سفارش تحویل پیک شد و تا پایان امروز می‌رسد.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem value="delivered" status="upcoming">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>تحویل نهایی</TimelineTitle>
        <TimelineTime dateTime="2026-12-02" />
      </TimelineItem>
    </Timeline>
  ),
}

export const DotsOnly: Story = {
  render: () => (
    <Timeline aria-label="فعالیت‌های حساب">
      <TimelineItem status="current">
        <TimelineMarker color="destructive" />
        <TimelineConnector />
        <TimelineTitle>تلاش ناموفق برای ورود</TimelineTitle>
        <TimelineTime dateTime="2026-12-01" />
        <TimelineDescription>
          رمز عبور نادرست از مرورگر دسکتاپ وارد شد.
        </TimelineDescription>
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker color="success" />
        <TimelineConnector />
        <TimelineTitle>تغییر رمز عبور</TimelineTitle>
        <TimelineTime dateTime="2026-11-25" />
      </TimelineItem>
      <TimelineItem status="complete">
        <TimelineMarker />
        <TimelineConnector />
        <TimelineTitle>ایجاد حساب کاربری</TimelineTitle>
        <TimelineTime dateTime="2026-11-10" />
      </TimelineItem>
    </Timeline>
  ),
}
