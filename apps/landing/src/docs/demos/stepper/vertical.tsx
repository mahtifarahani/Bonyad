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
    title: 'Store details',
    description: 'Name and address saved',
    completed: true,
  },
  {
    value: 'bank',
    title: 'Bank account',
    description: 'IBAN verification failed',
    error: true,
  },
  {
    value: 'shipping',
    title: 'Shipping methods',
    description: 'Courier and postal options',
  },
  {
    value: 'contract',
    title: 'Agreement',
    description: 'Available after verification',
    disabled: true,
  },
]

export default function StepperVertical() {
  return (
    <Stepper
      aria-label="Store setup"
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
