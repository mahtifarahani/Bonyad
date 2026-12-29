import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'
import type { Meta } from '@storybook/react-vite'
import { IconInfoCircle } from '@tabler/icons-react'

import { choice, optional, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Alert', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('سفارش ثبت شد', 'عنوان'),
    description: text(
      'پیک تا یک ساعت دیگر برای تحویل گرفتن بسته می‌رسد.',
      'توضیح',
    ),
    variant: choice('default', ['default', 'destructive'], 'شکل هشدار'),
    color: optional(
      ['primary', 'secondary', 'success', 'warning', 'info', 'destructive'],
      'رنگ بر اساس معنی',
    ),
    icon: toggle(true, 'آیکن'),
  },
  ({ title, description, icon, ...props }) => (
    <Alert className="max-w-md" {...props}>
      {icon && <IconInfoCircle />}
      <AlertTitle>{title}</AlertTitle>
      {description && <AlertDescription>{description}</AlertDescription>}
    </Alert>
  ),
)
