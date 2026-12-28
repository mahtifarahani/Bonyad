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
    title: 'Address',
    description: 'Where it ships',
    content: 'Enter the shipping address.',
  },
  {
    value: 'shipping',
    title: 'Shipping',
    description: 'Delivery speed',
    content: 'Choose standard or express delivery.',
  },
  {
    value: 'payment',
    title: 'Payment',
    description: 'Card or invoice',
    content: 'Add a payment method to finish.',
  },
]

export default function StepperBasic() {
  return (
    <Stepper aria-label="Checkout" className="w-full max-w-xl">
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
