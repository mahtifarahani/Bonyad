import { render } from '@testing-library/react'
import { cn } from 'tailwind-variants'
import { expect, it } from 'vitest'

import { Input } from '@/components/ui/input'
import { InputGroupInput } from '@/components/ui/input-group'

import { INPUT_CLASS, INPUT_GROUP_INPUT_CLASS } from './input-class'

const classOf = (node: React.ReactNode) =>
  render(node).container.querySelector('input')?.className

it('has the look of the generated Input and InputGroupInput', () => {
  expect(classOf(<Input aria-label="a" />)).toBe(cn(INPUT_CLASS))
  expect(classOf(<InputGroupInput aria-label="b" />)).toBe(
    cn(INPUT_CLASS, INPUT_GROUP_INPUT_CLASS),
  )
})
