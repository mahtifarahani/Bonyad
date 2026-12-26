import { Card, CardContent } from '@bonyad/ui/card'
import {
  Stepper,
  StepperDescription,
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
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

const meta = {
  title: 'Bonyad/Stepper',
  component: Stepper,
  decorators: [
    (Story) => <div className="max-w-2xl p-4 sm:p-6">{Story()}</div>,
  ],
} satisfies Meta<typeof Stepper>

export default meta
type Story = StoryObj<typeof meta>

const importSteps = [
  {
    value: 'upload',
    title: 'بارگذاری فایل',
    description: 'فایل اکسل یا CSV',
    content: 'فایل سفارش‌ها را انتخاب کنید تا ستون‌ها خوانده شوند.',
  },
  {
    value: 'columns',
    title: 'تطبیق ستون‌ها',
    description: 'اتصال به فیلدها',
    content: 'ستون‌های فایل را به کد سفارش، مشتری و مبلغ متصل کنید.',
  },
  {
    value: 'validate',
    title: 'اعتبارسنجی',
    description: 'بررسی خطاها',
    content: 'ردیف‌های دارای خطا پیش از ثبت نهایی نمایش داده می‌شوند.',
  },
  {
    value: 'review',
    title: 'بازبینی',
    description: 'پیش‌نمایش نهایی',
    content: 'خلاصهٔ ۱۲۴ ردیف آمادهٔ درون‌ریزی را بررسی کنید.',
  },
  {
    value: 'done',
    title: 'ثبت نهایی',
    description: 'تکمیل عملیات',
    content: 'درون‌ریزی با موفقیت انجام شد.',
  },
]

function HorizontalFiveSteps() {
  const [value, setValue] = useState<string | null>('columns')
  return (
    <Stepper
      aria-label="مراحل درون‌ریزی سفارش‌ها"
      value={value}
      onValueChange={(next) => setValue(next)}
    >
      <StepperList>
        {importSteps.map((step, index) => (
          <StepperItem key={step.value} value={step.value}>
            <StepperTrigger>
              <StepperIndicator>{index + 1}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>{step.title}</StepperTitle>
            <StepperDescription>{step.description}</StepperDescription>
            {index < importSteps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
      {importSteps.map((step) => (
        <StepperPanel key={step.value} value={step.value}>
          <Card>
            <CardContent className="text-sm text-muted-foreground">
              {step.content}
            </CardContent>
          </Card>
        </StepperPanel>
      ))}
      <div className="flex justify-between gap-2">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}

export const Horizontal: Story = {
  render: () => <HorizontalFiveSteps />,
}

const verticalSteps = [
  {
    value: 'account',
    title: 'اطلاعات فروشگاه',
    description: 'نام و نشانی ثبت شده است',
    completed: true,
  },
  {
    value: 'bank',
    title: 'حساب بانکی',
    description: 'شماره شبا تأیید نشد',
    error: true,
  },
  {
    value: 'shipping',
    title: 'تنظیمات ارسال',
    description: 'انتخاب پیک و پست',
  },
  {
    value: 'contract',
    title: 'قرارداد همکاری',
    description: 'پس از تأیید حساب فعال می‌شود',
    disabled: true,
  },
]

export const VerticalWithStates: Story = {
  render: () => (
    <Stepper
      aria-label="راه‌اندازی فروشگاه"
      orientation="vertical"
      defaultValue="bank"
    >
      <StepperList>
        {verticalSteps.map((step, index) => (
          <StepperItem
            key={step.value}
            value={step.value}
            completed={step.completed}
            error={step.error}
            disabled={step.disabled}
          >
            <StepperTrigger>
              <StepperIndicator>{index + 1}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>{step.title}</StepperTitle>
            <StepperDescription>{step.description}</StepperDescription>
            {index < verticalSteps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
      <div className="flex gap-2">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  ),
}
