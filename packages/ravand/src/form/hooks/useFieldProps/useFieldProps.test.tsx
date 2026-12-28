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
  address: z.object({ city: z.string().min(1) }).optional(),
  items: z.array(
    z.object({ name: z.string().min(1), qty: z.number().nullish() }),
  ),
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

  it.each([
    ['text that may stay empty', z.string(), '', false],
    ['text with .min(1)', z.string().min(1), '', true],
    ['an email', z.email(), '', true],
    ['an email or nothing', z.email().or(z.literal('')), '', false],
    ['an enum', z.enum(['a', 'b']), '', true],
    ['a list that may stay empty', z.array(z.string()), [], false],
    ['a list with .min(1)', z.array(z.string()).min(1), [], true],
    ['a boolean', z.boolean(), false, false],
    ['a box that must be ticked', z.literal(true), false, true],
    ['a number', z.number(), 0, true],
    ['a nullable number', z.number().nullable(), null, false],
    ['an async rule', z.string().refine(() => Promise.resolve(true)), '', true],
  ])(
    '%s: required follows the empty value',
    (_, valueSchema, start, wanted) => {
      function Probe() {
        return <output>{String(useFieldProps().required)}</output>
      }
      const { useAppForm: useProbeForm } = ravandForm.extendForm({
        fieldComponents: { Probe },
      })
      function ProbeForm() {
        const form = useProbeForm({
          defaultValues: { value: start as unknown },
          validators: { onSubmit: z.object({ value: valueSchema }) },
        })
        return <form.AppField name="value">{(f) => <f.Probe />}</form.AppField>
      }
      render(<ProbeForm />)
      expect(screen.getByRole('status').textContent).toBe(String(wanted))
    },
  )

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
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'abc',
          items: [{ name: 'میز', qty: null }],
        }),
      ),
    )
  })

  it('wires aria-describedby to description, error, both, and caller aria-describedby', async () => {
    const describedSchema = z.object({
      title: z.string().min(2, 'حداقل ۲ حرف'),
      note: z.string().min(2, 'توضیح الزامی'),
      agree: z.literal(true, { error: 'تأیید الزامی است' }),
      notify: z.literal(true, { error: 'اعلان الزامی است' }),
    })

    function DescribedForm() {
      const form = useAppForm({
        defaultValues: {
          title: '',
          note: '',
          agree: false,
          notify: false,
        },
        validators: { onChange: describedSchema },
        onSubmit: () => {},
      })
      return (
        <Form form={form}>
          <span id="ext-hint">راهنمای بیرونی</span>
          <form.AppField name="title">
            {(f) => (
              <f.Input
                label="عنوان"
                description="نام سفارش را وارد کنید"
                aria-describedby="ext-hint"
              />
            )}
          </form.AppField>
          <form.AppField name="note">
            {(f) => <f.Input label="یادداشت" />}
          </form.AppField>
          <form.AppField name="agree">
            {(f) => (
              <f.Checkbox
                label="پذیرش قوانین"
                description="قوانین را خوانده‌ام"
                aria-describedby="ext-hint"
              />
            )}
          </form.AppField>
          <form.AppField name="notify">
            {(f) => (
              <f.Switch
                label="اعلان"
                description="ارسال پیامک"
                aria-describedby="ext-hint"
              />
            )}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }

    render(<DescribedForm />)

    const titleInput = screen.getByRole('textbox', { name: 'عنوان' })
    const noteInput = screen.getByRole('textbox', { name: 'یادداشت' })
    const agreeCheckbox = screen.getByRole('checkbox', { name: 'پذیرش قوانین' })
    const notifySwitch = screen.getByRole('switch', { name: 'اعلان' })

    // Before validation error: links to description + caller aria-describedby (no error id).
    expect(titleInput.getAttribute('aria-describedby')).toBe(
      `${titleInput.id}-description ext-hint`,
    )
    expect(
      document.getElementById(`${titleInput.id}-description`)?.textContent,
    ).toBe('نام سفارش را وارد کنید')
    expect(document.getElementById(`${titleInput.id}-error`)).toBeNull()

    // No description and valid: no aria-describedby.
    expect(noteInput.getAttribute('aria-describedby')).toBeNull()

    // Checkbox & Switch link to their description + caller aria-describedby.
    expect(agreeCheckbox.getAttribute('aria-describedby')).toBe(
      `${agreeCheckbox.id}-description ext-hint`,
    )
    expect(notifySwitch.getAttribute('aria-describedby')).toBe(
      `${notifySwitch.id}-description ext-hint`,
    )

    // Submit to trigger validation errors on all fields.
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() => {
      // Both description and error + caller aria-describedby.
      expect(titleInput.getAttribute('aria-describedby')).toBe(
        `${titleInput.id}-description ${titleInput.id}-error ext-hint`,
      )
      expect(
        document.getElementById(`${titleInput.id}-error`)?.textContent,
      ).toBe('حداقل ۲ حرف')

      // Error only (no description).
      expect(noteInput.getAttribute('aria-describedby')).toBe(
        `${noteInput.id}-error`,
      )
      expect(
        document.getElementById(`${noteInput.id}-error`)?.textContent,
      ).toBe('توضیح الزامی')

      // Checkbox & Switch link to both description and error + caller aria-describedby.
      expect(agreeCheckbox.getAttribute('aria-describedby')).toBe(
        `${agreeCheckbox.id}-description ${agreeCheckbox.id}-error ext-hint`,
      )
      expect(
        document.getElementById(`${agreeCheckbox.id}-error`)?.textContent,
      ).toBe('تأیید الزامی است')
      expect(notifySwitch.getAttribute('aria-describedby')).toBe(
        `${notifySwitch.id}-description ${notifySwitch.id}-error ext-hint`,
      )
      expect(
        document.getElementById(`${notifySwitch.id}-error`)?.textContent,
      ).toBe('اعلان الزامی است')
    })
  })
})
