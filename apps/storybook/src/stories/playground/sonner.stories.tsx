import { Button } from '@bonyad/ui/button'
import { Toaster } from '@bonyad/ui/sonner'
import { toast } from 'sonner'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { choice, number, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Sonner', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('سفارش ثبت شد', 'عنوان'),
    description: text('پیک تا یک ساعت دیگر می‌رسد.', 'توضیح'),
    type: choice(
      'success',
      ['message', 'success', 'info', 'warning', 'error'],
      'نوع پیام',
    ),
    position: choice(
      'bottom-center',
      [
        'top-left',
        'top-center',
        'top-right',
        'bottom-left',
        'bottom-center',
        'bottom-right',
      ],
      'جای نمایش',
    ),
    duration: number(4000, 'مدت نمایش، میلی‌ثانیه', {
      min: 1000,
      max: 15000,
      step: 500,
    }),
    closeButton: toggle(false, 'دکمهٔ بستن'),
  },
  ({ title, description, type, ...props }) => (
    <>
      <Toaster {...props} />
      <Button
        variant="outline"
        onClick={() => toast[type](title, { description })}
      >
        نمایش پیام
      </Button>
    </>
  ),
)

/** One button per type. The toasts stay open side by side, to compare their colours. */
export const Colors: StoryObj = {
  render: () => (
    <div className="flex min-h-120 flex-wrap items-start justify-center gap-2 p-6">
      <Toaster expand visibleToasts={5} duration={15_000} />
      <Button variant="outline" onClick={() => toast('پیش‌نویس ذخیره شد')}>
        ساده
      </Button>
      <Button color="success" onClick={() => toast.success('سفارش ثبت شد')}>
        موفق
      </Button>
      <Button color="info" onClick={() => toast.info('پیک در راه است')}>
        اطلاع
      </Button>
      <Button
        color="warning"
        onClick={() => toast.warning('موجودی رو به پایان است')}
      >
        هشدار
      </Button>
      <Button
        color="destructive"
        onClick={() => toast.error('پرداخت انجام نشد')}
      >
        خطا
      </Button>
    </div>
  ),
}
