import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@bonyad/ui/stepper'

const steps = [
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

export default function StepperVertical() {
  return (
    <Stepper
      aria-label="راه‌اندازی فروشگاه"
      orientation="vertical"
      defaultValue="bank"
      className="w-full max-w-sm"
    >
      <StepperList>
        {steps.map((step, index) => (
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
            {index < steps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
    </Stepper>
  )
}
