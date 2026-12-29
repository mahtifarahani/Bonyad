import { JalaliCalendar } from '@bonyad/ui/jalali-calendar'
import { STORY_TODAY } from '../bonyad/fixtures'
import type { Meta } from '@storybook/react-vite'

import { choice, number, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = {
  title: 'Bonyad/Jalali Calendar',
  tags: ['no-screenshot'],
} satisfies Meta

export default meta

export const Playground = playground(
  {
    mode: choice(
      'single',
      ['single', 'multiple', 'range'],
      'انتخاب یک روز، چند روز یا بازه',
    ),
    captionLayout: choice(
      'label',
      ['label', 'dropdown', 'dropdown-months', 'dropdown-years'],
      'ماه و سال به‌صورت متن یا انتخابی',
    ),
    numberOfMonths: number(1, 'تعداد ماه‌ها', { min: 1, max: 3 }),
    showOutsideDays: toggle(true, 'روزهای ماه قبل و بعد'),
    showWeekNumber: toggle(false, 'شمارهٔ هفته'),
  },
  ({ mode, ...props }) => {
    const shared = {
      className: 'rounded-xl border',
      today: STORY_TODAY,
      defaultMonth: STORY_TODAY,
      ...props,
    }
    // Each mode has its own kind of value, so it starts again when the mode changes.
    if (mode === 'range')
      return <JalaliCalendar key={mode} mode={mode} {...shared} />
    if (mode === 'multiple')
      return <JalaliCalendar key={mode} mode={mode} {...shared} />
    return <JalaliCalendar key={mode} mode={mode} {...shared} />
  },
)
