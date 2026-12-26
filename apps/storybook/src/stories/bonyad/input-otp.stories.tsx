import { Button } from '@bonyad/ui/button'
import { Field, FieldLabel } from '@bonyad/ui/field'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from '@bonyad/ui/input-otp'
import type { Meta, StoryObj } from '@storybook/react-vite'
import * as React from 'react'

const meta = {
  title: 'Bonyad/InputOTP',
  decorators: [(Story) => <div className="max-w-md p-6">{Story()}</div>],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function ControlledDigitsDemo() {
  const [value, setValue] = React.useState('')
  const [completed, setCompleted] = React.useState('')
  const [submitted, setSubmitted] = React.useState('')

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(
          String(new FormData(event.currentTarget).get('code') ?? ''),
        )
      }}
    >
      <Field>
        <FieldLabel htmlFor="otp-controlled">کد تأیید</FieldLabel>
        <InputOTP
          id="otp-controlled"
          name="code"
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={value}
          onValueChange={setValue}
          onValueCommit={setCompleted}
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </Field>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Button type="submit" size="sm">
          تأیید
        </Button>
        <output data-testid="otp-value">{value}</output>
        <output data-testid="otp-complete">{completed}</output>
        <output data-testid="otp-submitted">{submitted}</output>
      </div>
    </form>
  )
}

function AlphanumericDemo() {
  const [value, setValue] = React.useState('')
  return (
    <Field>
      <FieldLabel htmlFor="otp-alpha">کد ترکیبی</FieldLabel>
      <InputOTP
        id="otp-alpha"
        maxLength={6}
        pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
        value={value}
        onValueChange={setValue}
      >
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <output data-testid="otp-alpha-value">{value}</output>
    </Field>
  )
}

export const ControlledDigits: Story = {
  render: () => <ControlledDigitsDemo />,
}

export const Alphanumeric: Story = {
  render: () => <AlphanumericDemo />,
}
