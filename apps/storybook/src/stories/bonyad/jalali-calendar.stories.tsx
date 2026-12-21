import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'
import type { Meta, StoryObj } from '@storybook/react-vite'

import { STORY_TODAY } from './fixtures'

const meta = {
  title: 'Bonyad/Jalali Calendar',
  component: JalaliCalendar,
  args: {
    today: STORY_TODAY,
    defaultMonth: STORY_TODAY,
    className: 'rounded-lg border',
  },
} satisfies Meta<typeof JalaliCalendar>

export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
  args: { mode: 'single', selected: new Date(2026, 11, 5) },
}

export const Range: Story = {
  args: {
    mode: 'range',
    numberOfMonths: 2,
    selected: { from: new Date(2026, 11, 3), to: new Date(2026, 11, 12) },
  },
}

export const DisabledFuture: Story = {
  args: { mode: 'single', disabled: { after: STORY_TODAY } },
}

export const Dropdowns: Story = {
  args: { mode: 'single', captionLayout: 'dropdown' },
}
