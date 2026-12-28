import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, it } from 'vitest'

import type { BadgeProps } from '@/components/ui/badge'
import { Input, type InputProps } from '@/components/ui/input'

// Only types: a status map is typed against the component's props.
const STATUS_COLOUR: Record<'paid' | 'late', BadgeProps['color']> = {
  paid: 'success',
  late: 'warning',
}

function Amount(props: InputProps) {
  const [amount, setAmount] = useState(2)
  return (
    <Input
      type="number"
      aria-label="amount"
      value={amount}
      onChange={(event) => setAmount(event.target.valueAsNumber)}
      {...props}
    />
  )
}

it('takes a number as its value, as React does', async () => {
  render(<Amount />)
  const input = screen.getByRole<HTMLInputElement>('spinbutton')
  expect(input.value).toBe('2')
  await userEvent.type(input, '5')
  expect(input.valueAsNumber).toBe(25)
  expect(STATUS_COLOUR.paid).toBe('success')
})
