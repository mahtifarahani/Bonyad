import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import { Form } from '../../components/Form/Form'
import { ravandForm } from '../../formHook'
import { useFieldProps } from './useFieldProps'

/** An app field: a plain <input> wired through useFieldProps. */
function CodeField({ label, required }: { label: string; required?: boolean }) {
  const field = useFieldProps<string>({ label, required })
  return (
    <label>
      <span data-testid={`label-${field.name}`}>{field.label}</span>
      <input
        name={field.name}
        value={field.value}
        onChange={(e) => field.onChange(e.target.value)}
        onBlur={field.onBlur}
        data-required={field.required}
      />
      {field.errorMessage && <em>{field.errorMessage}</em>}
    </label>
  )
}

const { useAppForm } = ravandForm.extendForm({
  fieldComponents: { CodeField },
})

const schema = z.object({
  code: z.string().min(3, 'حداقل ۳ حرف'),
  note: z.string().optional(),
  parent: z.string().nullable(),
  tag: z.string().default('x'),
  address: z.object({ city: z.string() }).optional(),
  items: z.array(z.object({ name: z.string(), qty: z.number().nullish() })),
})
type Values = z.input<typeof schema>

function AppForm({
  onSubmit,
  requiredNote,
}: {
  onSubmit: (v: Values) => void
  requiredNote?: boolean
}) {
  const form = useAppForm({
    defaultValues: {
      code: '',
      note: '',
      parent: null,
      tag: 'x',
      address: { city: '' },
      items: [{ name: '', qty: null }],
    } as Values,
    validators: { onChange: schema },
    onSubmit: ({ value }) => onSubmit(value),
  })
  const names = [
    'code',
    'note',
    'parent',
    'tag',
    'address.city',
    'items[0].name',
    'items[0].qty',
  ] as const
  return (
    <Form form={form}>
      {names.map((name) => (
        <form.AppField key={name} name={name}>
          {(f) => (
            <f.CodeField
              label={name}
              required={name === 'note' ? requiredNote : undefined}
            />
          )}
        </form.AppField>
      ))}
      <form.SubmitButton />
    </Form>
  )
}

const input = (name: string) =>
  document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!

describe('useFieldProps', () => {
  it('derives required from the zod schema, through objects and arrays', () => {
    render(<AppForm onSubmit={() => {}} />)
    const required = (name: string) => input(name).dataset.required
    expect(required('code')).toBe('true')
    expect(required('note')).toBe('false') // optional
    expect(required('parent')).toBe('false') // nullable
    expect(required('tag')).toBe('false') // has a default
    expect(required('address.city')).toBe('true')
    expect(required('items[0].name')).toBe('true')
    expect(required('items[0].qty')).toBe('false') // nullish
    expect(screen.getByTestId('label-code').textContent).toBe('code*')
    expect(screen.getByTestId('label-note').textContent).toBe('note')
  })

  it('lets the `required` option override the schema', () => {
    render(<AppForm onSubmit={() => {}} requiredNote />)
    expect(input('note').dataset.required).toBe('true')
    expect(screen.getByTestId('label-note').textContent).toBe('note*')
  })

  it('wires value, change, blur and the error message into an app field', async () => {
    const onSubmit = vi.fn<(v: Values) => void>()
    render(<AppForm onSubmit={onSubmit} />)
    fireEvent.change(input('code'), { target: { value: 'ab' } })
    fireEvent.blur(input('code'))
    expect(await screen.findByText('حداقل ۳ حرف')).toBeTruthy()
    fireEvent.change(input('code'), { target: { value: 'abc' } })
    fireEvent.change(input('items[0].name'), { target: { value: 'میز' } })
    fireEvent.change(input('address.city'), { target: { value: 'تهران' } })
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'abc',
          items: [{ name: 'میز', qty: null }],
        }),
      ),
    )
  })
})
