import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@bonyad/ui/stepper'
import { useLocale } from '@bonyad/ui/locale'
import type { Meta } from '@storybook/react-vite'

import { choice, playground, toggle } from './playground'

// Its states are in the other stories, which have screenshots.
const meta = { title: 'Bonyad/Stepper', tags: ['no-screenshot'] } satisfies Meta

export default meta

const STEPS = [
  {
    value: 'file',
    title: 'بارگذاری فایل',
    content: 'فایل سفارش‌ها را انتخاب کنید.',
  },
  { value: 'check', title: 'بررسی', content: 'ردیف‌های خطادار را درست کنید.' },
  { value: 'done', title: 'ثبت', content: 'همه‌چیز آمادهٔ ثبت است.' },
]

function Steps(props: {
  orientation: 'horizontal' | 'vertical'
  linear: boolean
}) {
  const { formatNumber } = useLocale()
  return (
    <Stepper
      aria-label="ورود سفارش‌ها"
      defaultValue="file"
      className="w-full max-w-xl"
      {...props}
    >
      <StepperList>
        {STEPS.map(({ value, title }, index) => (
          <StepperItem key={value} value={value}>
            <StepperTrigger>
              <StepperIndicator>{formatNumber(index + 1)}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>{title}</StepperTitle>
            {index < STEPS.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
      {STEPS.map(({ value, content }) => (
        <StepperPanel key={value} value={value}>
          {content}
        </StepperPanel>
      ))}
      <div className="flex gap-2">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}

export const Playground = playground(
  {
    orientation: choice('horizontal', ['horizontal', 'vertical'], 'چیدمان'),
    linear: toggle(true, 'مرحله‌ها فقط به ترتیب'),
  },
  Steps,
)
