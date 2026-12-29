import { Button } from '@bonyad/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@bonyad/ui/dialog'
import type { Meta } from '@storybook/react-vite'

import { playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Dialog', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('ویرایش سفارش', 'عنوان'),
    description: text(
      'تغییرها بعد از ذخیره برای مشتری هم فرستاده می‌شود.',
      'توضیح',
    ),
    showCloseButton: toggle(true, 'دکمهٔ بستن'),
    closeOnOutsidePress: toggle(true, 'بسته شدن با کلیک بیرون'),
  },
  ({ title, description, closeOnOutsidePress, ...props }) => (
    <Dialog closeOnOutsidePress={closeOnOutsidePress}>
      <DialogTrigger render={<Button variant="outline" />}>
        باز کردن
      </DialogTrigger>
      <DialogContent {...props}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            انصراف
          </DialogClose>
          <Button>ذخیره</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
)
