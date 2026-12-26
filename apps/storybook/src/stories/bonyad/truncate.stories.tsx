import { TooltipProvider } from '@bonyad/ui/tooltip'
import { Truncate } from '@bonyad/ui/truncate'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Bonyad/Truncate',
  component: Truncate,
  decorators: [
    (Story) => (
      <TooltipProvider>
        <div className="w-72 p-6">{Story()}</div>
      </TooltipProvider>
    ),
  ],
} satisfies Meta<typeof Truncate>

export default meta
type Story = StoryObj<typeof meta>

export const OverflowAndShort: Story = {
  args: {
    children: 'تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴، طبقه سوم',
  },
  render: () => (
    <div className="flex flex-col gap-3">
      <Truncate className="max-w-48">
        تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴، طبقه سوم
      </Truncate>
      <Truncate className="max-w-48">متن کوتاه بدون تولتیپ</Truncate>
    </div>
  ),
}
