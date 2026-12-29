import { Button } from '@bonyad/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@bonyad/ui/alert-dialog'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'UI/Alert Dialog',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('سفارش حذف شود؟', 'عنوان'),
    description: text('این کار برگشت‌پذیر نیست.', 'توضیح'),
    action: text('حذف سفارش', 'متن دکمهٔ اصلی'),
    destructive: toggle(true, 'دکمهٔ اصلی خطرناک است'),
    size: choice('default', ['sm', 'default'], 'اندازه'),
  },
  ({ title, description, action, destructive, ...props }) => (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>
        باز کردن
      </AlertDialogTrigger>
      <AlertDialogContent {...props}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction variant={destructive ? 'destructive' : 'default'}>
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
)
