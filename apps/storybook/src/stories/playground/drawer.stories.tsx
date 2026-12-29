import { Button } from '@bonyad/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerClose,
} from '@bonyad/ui/drawer'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, text, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Drawer', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    title: text('ویرایش سفارش', 'عنوان'),
    description: text(
      'تغییرها بعد از ذخیره برای مشتری هم فرستاده می‌شود.',
      'توضیح',
    ),
    swipeDirection: choice(
      'down',
      ['down', 'up', 'left', 'right'],
      'سمت باز و بسته شدن',
    ),
    showSwipeHandle: toggle(true, 'دستگیرهٔ کشیدن'),
    showCloseButton: toggle(true, 'دکمهٔ بستن'),
  },
  ({ title, description, swipeDirection, showSwipeHandle, ...props }) => (
    <Drawer swipeDirection={swipeDirection} showSwipeHandle={showSwipeHandle}>
      <DrawerTrigger render={<Button variant="outline" />}>
        باز کردن
      </DrawerTrigger>
      <DrawerContent {...props}>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>
            انصراف
          </DrawerClose>
          <Button>ذخیره</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
)
