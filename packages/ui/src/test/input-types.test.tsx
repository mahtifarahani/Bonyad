// A field of the app's own passes its props on to a Bonyad input.
import type { ComponentProps } from 'react'

import { render, screen } from '@testing-library/react'
import { expect, expectTypeOf, it } from 'vitest'

import { Field } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupInput,
  InputGroupTextarea,
} from '@/components/ui/input-group'

function CodeInput({ className, ...props }: ComponentProps<'input'>) {
  return (
    <InputGroup className={className}>
      <InputGroupInput dir="ltr" {...props} />
    </InputGroup>
  )
}

// UI SDK's `onSubmit` of a textarea gets the text, not an event.
function Note(props: Omit<ComponentProps<'textarea'>, 'onSubmit'>) {
  return <InputGroupTextarea {...props} />
}

const Wrapped = ({ className, ...props }: ComponentProps<typeof Input>) => (
  <Field className={className}>
    <Input {...props} />
  </Field>
)

it("takes every prop of React's own input and textarea", () => {
  render(
    <>
      <CodeInput aria-label="code" defaultValue={12} />
      <Note aria-label="note" defaultValue="text" />
      <Wrapped aria-label="name" className="max-w-sm" defaultValue="Sara" />
    </>,
  )
  expect(screen.getByLabelText('code')).toHaveProperty('value', '12')
  expect(screen.getByLabelText('note')).toHaveProperty('value', 'text')
  expect(screen.getByLabelText('name')).toHaveProperty('value', 'Sara')
})

it('types className as text, the only form that works', () => {
  type ClassName<T extends React.ElementType> = ComponentProps<T>['className']
  expectTypeOf<ClassName<typeof Input>>().toEqualTypeOf<string | undefined>()
  expectTypeOf<ClassName<typeof InputGroupInput>>().toEqualTypeOf<
    string | undefined
  >()
  expectTypeOf<ClassName<typeof InputGroupTextarea>>().toEqualTypeOf<
    string | undefined
  >()
})
