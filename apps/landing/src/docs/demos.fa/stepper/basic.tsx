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

const steps = [
  {
    value: 'address',
    title: 'نشانی تحویل',
    description: 'مقصد ارسال سفارش',
    content: 'نشانی گیرنده را وارد کنید.',
  },
  {
    value: 'shipping',
    title: 'روش ارسال',
    description: 'پیک یا پست',
    content: 'زمان و شیوهٔ ارسال بسته را انتخاب کنید.',
  },
  {
    value: 'payment',
    title: 'پرداخت',
    description: 'کارت بانکی یا فاکتور',
    content: 'روش پرداخت را برای ثبت نهایی انتخاب کنید.',
  },
]

export default function StepperBasic() {
  return (
    <Stepper aria-label="ثبت سفارش" className="w-full max-w-xl">
      <StepperList>
        {steps.map((step, index) => (
          <StepperItem key={step.value} value={step.value}>
            <StepperTrigger>
              <StepperIndicator>{index + 1}</StepperIndicator>
            </StepperTrigger>
            <StepperTitle>{step.title}</StepperTitle>
            <StepperDescription>{step.description}</StepperDescription>
            {index < steps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
      {steps.map((step) => (
        <StepperPanel
          key={step.value}
          value={step.value}
          className="rounded-lg border bg-card p-4 text-sm text-muted-foreground"
        >
          {step.content}
        </StepperPanel>
      ))}
      <div className="flex justify-between gap-2">
        <StepperPrevious />
        <StepperNext />
      </div>
    </Stepper>
  )
}
