import type { ReactNode } from 'react'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import * as z from 'zod'

import { RavandProvider } from '../app'
import type { ravandFieldComponents } from '../form'
import { Form, useAppForm } from '../form'

interface RenderFieldOptions<TValue> {
  /** The field's starting value (the form is `{ value }`). */
  defaultValue: TValue
  /** Zod schema of the value; becomes `validators.onChange: z.object({ value: schema })`. */
  schema?: z.ZodType
  /** The field, e.g. `(f) => <f.Input label="نام" />`. */
  field: (components: typeof ravandFieldComponents) => ReactNode
  /** Reading direction passed to `RavandProvider`. @default 'rtl' */
  dir?: 'rtl' | 'ltr'
}

/** Renders one Ravand field in a real form. `submit()` clicks «ذخیره»; `onSubmit` gets the value. */
export function renderField<TValue>({
  defaultValue,
  schema = z.unknown(),
  field,
  dir = 'rtl',
}: RenderFieldOptions<TValue>) {
  const onSubmit = vi.fn<(value: TValue) => void>()
  function Harness() {
    const form = useAppForm({
      // `unknown` keeps TanStack's DeepKeys from expanding the generic TValue.
      defaultValues: { value: defaultValue as unknown },
      validators: { onChange: z.object({ value: schema }) },
      onSubmit: ({ value }) => onSubmit(value.value as TValue),
    })
    return (
      <Form form={form}>
        <form.AppField name="value">{field}</form.AppField>
        <form.SubmitButton />
      </Form>
    )
  }
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <RavandProvider dir={dir}>
        <Harness />
      </RavandProvider>
    </QueryClientProvider>,
  )
  return {
    ...view,
    onSubmit,
    submit: () =>
      fireEvent.click(
        screen.getByRole('button', { name: dir === 'rtl' ? 'ذخیره' : 'Save' }),
      ),
  }
}
