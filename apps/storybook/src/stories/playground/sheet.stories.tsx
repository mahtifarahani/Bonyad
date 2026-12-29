import { Button } from '@bonyad/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@bonyad/ui/sheet'
import type { Meta } from '@storybook/react-vite'

import { optional, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Sheet', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('ویرایش سفارش', 'عنوان'),
    description: text(
      'تغییرها بعد از ذخیره برای مشتری هم فرستاده می‌شود.',
      'توضیح',
    ),
    side: optional(['top', 'right', 'bottom', 'left'], 'سمت باز شدن'),
    showCloseButton: toggle(true, 'دکمهٔ بستن'),
    closeOnOutsidePress: toggle(true, 'بسته شدن با کلیک بیرون'),
  },
  ({ title, description, closeOnOutsidePress, ...props }) => (
    <Sheet closeOnOutsidePress={closeOnOutsidePress}>
      <SheetTrigger render={<Button variant="outline" />}>
        باز کردن
      </SheetTrigger>
      <SheetContent {...props}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>انصراف</SheetClose>
          <Button>ذخیره</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
)
