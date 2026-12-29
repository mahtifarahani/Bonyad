import { Button } from '@bonyad/ui/button'
import { Input } from '@bonyad/ui/input'
import { Tour } from '@bonyad/ui/tour'
import { useState } from 'react'

const steps = [
  {
    title: 'به فروشگاهتان خوش آمدید',
    description: 'بخش‌های اصلی این صفحه را در یک دقیقه ببینید.',
  },
  {
    target: '[data-tour="search"]',
    title: 'جستجوی سفارش',
    description: 'با شمارهٔ سفارش یا نام مشتری جستجو کنید.',
  },
  {
    target: '[data-tour="new-order"]',
    title: 'ثبت سفارش',
    description: 'سفارش‌های تلفنی را اینجا ثبت کنید.',
  },
]

export default function TourBasic() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        data-tour="search"
        aria-label="جستجوی سفارش‌ها"
        placeholder="جستجوی سفارش‌ها"
        className="w-48"
      />
      <Button data-tour="new-order">سفارش تازه</Button>
      <Button variant="outline" onClick={() => setOpen(true)}>
        راهنمای صفحه
      </Button>
      <Tour steps={steps} open={open} onOpenChange={setOpen} />
    </div>
  )
}
