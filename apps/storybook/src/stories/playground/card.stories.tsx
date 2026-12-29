import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Card', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('سفارش ۱۲۳۴', 'عنوان'),
    description: text('ثبت‌شده در ۱۰ آذر', 'توضیح'),
    size: choice('default', ['sm', 'default'], 'اندازه'),
    footer: toggle(true, 'بخش دکمه‌ها'),
    footerBar: toggle(false, 'خط و پس‌زمینهٔ جدا برای دکمه‌ها'),
  },
  ({ title, description, footer, footerBar, ...props }) => (
    <Card className="w-full max-w-sm" {...props}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>دو بسته، مقصد شیراز</CardContent>
      {footer && (
        <CardFooter
          className={
            footerBar ? 'justify-end gap-2 border-t' : 'justify-end gap-2'
          }
        >
          <Button variant="outline">لغو</Button>
          <Button>پیگیری</Button>
        </CardFooter>
      )}
    </Card>
  ),
)
