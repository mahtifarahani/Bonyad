import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@bonyad/ui/accordion'
import type { Meta } from '@storybook/react-vite'

import { playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'UI/Accordion', tags: ['no-screenshot'] } satisfies Meta

export default meta

export const Playground = playground(
  {
    multiple: toggle(false, 'چند بخش با هم باز بمانند'),
    disabled: toggle(false, 'غیرفعال'),
  },
  (props) => (
    <Accordion
      key={String(props.multiple)}
      className="w-full max-w-md"
      defaultValue={['time']}
      {...props}
    >
      <AccordionItem value="time">
        <AccordionTrigger>سفارش کی می‌رسد؟</AccordionTrigger>
        <AccordionContent>
          در تهران همان روز و در شهرهای دیگر ۲ تا ۴ روز کاری.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="return">
        <AccordionTrigger>چطور مرجوع کنم؟</AccordionTrigger>
        <AccordionContent>
          تا هفت روز از صفحهٔ سفارش درخواست بدهید.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
)
