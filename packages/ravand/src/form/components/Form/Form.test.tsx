import type { ReactNode } from 'react'

import { toast } from 'sonner'
import { QueryClientProvider, useMutation } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createPortal } from 'react-dom'
import { describe, expect, it, vi } from 'vitest'
import * as z from 'zod'

import {
  createQueryClient,
  type ErrorsAdapter,
  RavandProvider,
} from '../../../app'
import { useAppForm } from '../../formHook'
import { Form } from './Form'

class FieldsError extends Error {
  fields: Record<string, string>
  constructor(fields: Record<string, string>) {
    super('invalid')
    this.fields = fields
  }
}

const errors: ErrorsAdapter = {
  toMessage: (e) => (e instanceof Error ? e.message : 'خطا'),
  toFieldErrors: (e) => (e instanceof FieldsError ? e.fields : null),
}

const schema = z.object({ title: z.string().min(2, 'حداقل ۲ حرف') })

function renderInRouter(ui: () => ReactNode) {
  const root = createRootRoute()
  const page = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: ui,
  })
  const router = createRouter({
    routeTree: root.addChildren([page]),
    history: createMemoryHistory(),
  })
  render(
    <RavandProvider locale="fa-IR" errors={errors}>
      <RouterProvider router={router} />
    </RavandProvider>,
  )
}

function TitleForm({
  save,
}: {
  save: (v: { title: string }) => Promise<unknown>
}) {
  const form = useAppForm({
    defaultValues: { title: '' },
    validators: { onChange: schema },
    onSubmit: ({ value }) => save(value),
  })
  return (
    <Form form={form}>
      <form.AppField name="title">
        {(f) => <f.Input label="عنوان" />}
      </form.AppField>
      <form.SubmitButton />
    </Form>
  )
}

const submit = async () =>
  fireEvent.click(await screen.findByRole('button', { name: 'ذخیره' }))

describe('Form', () => {
  it('marks the required field from the schema', async () => {
    renderInRouter(() => <TitleForm save={async () => {}} />)
    expect(await screen.findByRole('textbox', { name: 'عنوان' })).toBeTruthy()
    expect(screen.getByText('*')).toBeTruthy()
  })

  it('shows client validation errors after submit and does not call save', async () => {
    const save = vi.fn<(v: { title: string }) => Promise<void>>()
    renderInRouter(() => <TitleForm save={save} />)
    await submit()
    expect(await screen.findByText('حداقل ۲ حرف')).toBeTruthy()
    expect(save).not.toHaveBeenCalled()
  })

  it('maps server field errors onto fields and clears them on edit', async () => {
    renderInRouter(() => (
      <TitleForm
        save={async () => {
          throw new FieldsError({ title: 'این عنوان تکراری است' })
        }}
      />
    ))
    fireEvent.change(await screen.findByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    await submit()
    expect(await screen.findByText('این عنوان تکراری است')).toBeTruthy()

    fireEvent.change(screen.getByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش ۲' },
    })
    await waitFor(() =>
      expect(screen.queryByText('این عنوان تکراری است')).toBeNull(),
    )
  })

  it('shows non-field errors as a form alert', async () => {
    renderInRouter(() => (
      <TitleForm
        save={async () => {
          throw new Error('سرور در دسترس نیست')
        }}
      />
    ))
    fireEvent.change(await screen.findByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    await submit()
    expect((await screen.findByRole('alert')).textContent).toBe(
      'سرور در دسترس نیست',
    )
  })

  it('shows a form alert when toFieldErrors returns an empty object', async () => {
    renderInRouter(() => (
      <TitleForm
        save={async () => {
          throw new FieldsError({})
        }}
      />
    ))
    fireEvent.change(await screen.findByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    await submit()
    expect((await screen.findByRole('alert')).textContent).toBe('invalid')
  })

  it('focuses the first invalid field after a failed submit, client or server', async () => {
    function TwoFields({ fail }: { fail: () => void }) {
      const form = useAppForm({
        defaultValues: { code: 'A', way: undefined as string | undefined },
        validators: {
          onChange: z.object({
            code: z.string(),
            way: z.string('روش را انتخاب کنید'),
          }),
        },
        onSubmit: async () => fail(),
      })
      return (
        <Form form={form}>
          <form.AppField name="code">
            {(f) => <f.Input label="کد" />}
          </form.AppField>
          <form.AppField name="way">
            {(f) => <f.RadioGroup label="روش" options={{ post: 'پست' }} />}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }
    renderInRouter(() => (
      <TwoFields
        fail={() => {
          throw new FieldsError({ code: 'تکراری است' })
        }}
      />
    ))
    await submit()
    // A group's own element can't take the focus: its first radio does.
    const radio = await screen.findByRole('radio', { name: 'پست' })
    await waitFor(() => expect(document.activeElement).toBe(radio))

    fireEvent.click(radio)
    await submit()
    await screen.findByText('تکراری است')
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('textbox', { name: 'کد' }),
      ),
    )
  })

  it('submits only itself when it is inside another form through a portal', async () => {
    const outer = vi.fn<(v: { title: string }) => Promise<void>>(async () => {})
    const inner = vi.fn<(v: { title: string }) => Promise<void>>(async () => {})
    function Nested() {
      const a = useAppForm({
        defaultValues: { title: 'بیرونی' },
        onSubmit: ({ value }) => outer(value),
      })
      const b = useAppForm({
        defaultValues: { title: 'درونی' },
        onSubmit: ({ value }) => inner(value),
      })
      return (
        <Form form={a}>
          {createPortal(
            <Form form={b}>
              <b.SubmitButton>ثبت درونی</b.SubmitButton>
            </Form>,
            document.body,
          )}
        </Form>
      )
    }
    render(<Nested />)
    fireEvent.click(screen.getByRole('button', { name: 'ثبت درونی' }))
    await waitFor(() => expect(inner).toHaveBeenCalledTimes(1))
    expect(outer).not.toHaveBeenCalled()
  })

  it('shows a failed mutation once: as the alert, without an extra toast', async () => {
    const toastError = vi.spyOn(toast, 'error')
    const queryClient = createQueryClient({ errors })
    function MutationForm() {
      const save = useMutation({
        mutationFn: async (_value: { title: string }) => {
          throw new Error('سرور در دسترس نیست')
        },
      })
      return <TitleForm save={(value) => save.mutateAsync(value)} />
    }
    render(
      <QueryClientProvider client={queryClient}>
        <RavandProvider locale="fa-IR" errors={errors}>
          <MutationForm />
        </RavandProvider>
      </QueryClientProvider>,
    )
    fireEvent.change(screen.getByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'سرور در دسترس نیست',
    )
    // The deferred toast check has run by now; the alert already showed the error.
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(toastError).not.toHaveBeenCalled()
    toastError.mockRestore()
  })

  it('works in any container, with no router and no provider', async () => {
    const save = vi.fn<(v: { title: string }) => Promise<void>>(async () => {})
    function Inline() {
      const form = useAppForm({
        defaultValues: { title: '' },
        onSubmit: ({ value }) => save(value),
      })
      return (
        <aside>
          <Form form={form}>
            <form.AppField name="title">
              {(f) => <f.Input label="عنوان" />}
            </form.AppField>
            <form.SubmitButton>ثبت</form.SubmitButton>
          </Form>
        </aside>
      )
    }
    render(<Inline />)
    fireEvent.change(screen.getByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'ثبت' }))
    await waitFor(() => expect(save).toHaveBeenCalledWith({ title: 'سفارش' }))
  })

  it('shows a general message (not the internal name) when a hidden required field fails, and warns in dev', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const p10Schema = z.object({
      name: z.string().min(1, 'نام الزامی است'),
      freezeUntil: z.string('تاریخ توقف الزامی است'),
    })
    function ConditionalForm() {
      const form = useAppForm({
        defaultValues: {
          name: 'علی',
          freezeUntil: undefined as unknown as string,
        },
        validators: { onChange: p10Schema },
        onSubmit: async () => {},
      })
      return (
        <Form form={form}>
          <form.AppField name="name">
            {(f) => <f.Input label="نام" />}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }

    renderInRouter(() => <ConditionalForm />)
    await submit()
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(
      'برخی از مقادیر فرم معتبر نیستند. فرم را بررسی کنید و دوباره تلاش کنید.',
    )
    expect(alert.textContent).not.toContain('freezeUntil')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('freezeUntil'))
    warn.mockRestore()
  })

  it('shows the field label in the form alert when a hidden field has .meta({ label })', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const labeledSchema = z.object({
      name: z.string().min(1),
      freezeUntil: z.string('الزامی است').meta({ label: 'تاریخ توقف' }),
    })
    function LabeledHiddenForm() {
      const form = useAppForm({
        defaultValues: {
          name: 'علی',
          freezeUntil: undefined as unknown as string,
        },
        validators: { onChange: labeledSchema },
        onSubmit: async () => {},
      })
      return (
        <Form form={form}>
          <form.AppField name="name">
            {(f) => <f.Input label="نام" />}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }

    renderInRouter(() => <LabeledHiddenForm />)
    await submit()
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('تاریخ توقف: الزامی است')
    expect(alert.textContent).not.toContain('freezeUntil')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('freezeUntil'))
    warn.mockRestore()
  })

  it('remembers the label of a field that was mounted earlier and then hidden', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const stepSchema = z.object({
      name: z.string().min(1),
      secretCode: z.string().min(3, 'حداقل ۳ حرف'),
    })
    function SteppedLikeForm({ showSecret }: { showSecret: boolean }) {
      const form = useAppForm({
        defaultValues: { name: 'علی', secretCode: '' },
        validators: { onChange: stepSchema },
        onSubmit: async () => {},
      })
      return (
        <Form form={form}>
          <form.AppField name="name">
            {(f) => <f.Input label="نام" />}
          </form.AppField>
          {showSecret && (
            <form.AppField name="secretCode">
              {(f) => <f.Input label="کد محرمانه" />}
            </form.AppField>
          )}
          <form.SubmitButton />
        </Form>
      )
    }

    const { rerender } = render(
      <RavandProvider locale="fa-IR" errors={errors}>
        <SteppedLikeForm showSecret={true} />
      </RavandProvider>,
    )
    expect(screen.getByRole('textbox', { name: 'کد محرمانه' })).toBeTruthy()
    rerender(
      <RavandProvider locale="fa-IR" errors={errors}>
        <SteppedLikeForm showSecret={false} />
      </RavandProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe('کد محرمانه: حداقل ۳ حرف')
    expect(alert.textContent).not.toContain('secretCode')
    warn.mockRestore()
  })

  it('shows server field errors for fields not on screen in the form alert', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    renderInRouter(() => (
      <TitleForm
        save={async () => {
          throw new FieldsError({ hiddenKey: 'مقدار نامعتبر' })
        }}
      />
    ))
    fireEvent.change(await screen.findByRole('textbox', { name: 'عنوان' }), {
      target: { value: 'سفارش' },
    })
    await submit()
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toBe(
      'برخی از مقادیر فرم معتبر نیستند. فرم را بررسی کنید و دوباره تلاش کنید.',
    )
    expect(alert.textContent).not.toContain('hiddenKey')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('hiddenKey'))
    warn.mockRestore()
  })
})

describe('Form server errors across steps', () => {
  it('drops the alert once the field was fixed and is off screen again', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    function Steps({ step }: { step: 1 | 2 }) {
      const form = useAppForm({
        defaultValues: { code: 'A1', note: '' },
        onSubmit: async () => {
          throw new FieldsError({ code: 'تکراری است' })
        },
      })
      return (
        <Form form={form}>
          {step === 1 ? (
            <form.AppField name="code">
              {(f) => <f.Input label="کد" />}
            </form.AppField>
          ) : (
            <form.AppField name="note">
              {(f) => <f.Input label="یادداشت" />}
            </form.AppField>
          )}
          <form.SubmitButton />
        </Form>
      )
    }
    const at = (step: 1 | 2) => (
      <RavandProvider locale="fa-IR" errors={errors}>
        <Steps step={step} />
      </RavandProvider>
    )
    const { rerender } = render(at(1))
    rerender(at(2))
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect((await screen.findByRole('alert')).textContent).toBe(
      'کد: تکراری است',
    )
    rerender(at(1))
    fireEvent.change(screen.getByRole('textbox', { name: 'کد' }), {
      target: { value: 'A2' },
    })
    rerender(at(2))
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    warn.mockRestore()
  })
})

describe('Form keyboard shortcut', () => {
  function TwoForms({
    first,
    second,
  }: {
    first: (v: { title: string }) => void
    second: (v: { title: string }) => void
  }) {
    const a = useAppForm({
      defaultValues: { title: 'الف' },
      onSubmit: ({ value }) => first(value),
    })
    const b = useAppForm({
      defaultValues: { title: 'ب' },
      onSubmit: ({ value }) => second(value),
    })
    return (
      <>
        <Form form={a}>
          <a.AppField name="title">
            {(field) => <field.Input label="اول" />}
          </a.AppField>
          <a.SubmitButton />
        </Form>
        <Form form={b}>
          <b.AppField name="title">
            {(field) => <field.Input label="دوم" />}
          </b.AppField>
        </Form>
      </>
    )
  }

  it('submits the form that has focus on Mod+S or Mod+Enter, from inside a text field', async () => {
    const first = vi.fn<(v: { title: string }) => void>()
    const second = vi.fn<(v: { title: string }) => void>()
    render(
      <RavandProvider
        locale="fa-IR"
        hotkeys={{ defaultOptions: { platform: 'windows' } }}
      >
        <TwoForms first={first} second={second} />
      </RavandProvider>,
    )
    const input = screen.getByRole('textbox', { name: 'دوم' })
    input.focus()
    fireEvent.keyDown(input, { key: 's', code: 'KeyS', ctrlKey: true })
    await waitFor(() => expect(second).toHaveBeenCalledWith({ title: 'ب' }))
    expect(first).not.toHaveBeenCalled()

    const other = screen.getByRole('textbox', { name: 'اول' })
    other.focus()
    fireEvent.keyDown(other, { key: 'Enter', code: 'Enter', ctrlKey: true })
    await waitFor(() => expect(first).toHaveBeenCalledWith({ title: 'الف' }))
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('names the shortcut on the submit button', () => {
    render(
      <RavandProvider
        locale="fa-IR"
        hotkeys={{ defaultOptions: { platform: 'windows' } }}
      >
        <TwoForms
          first={vi.fn<(v: { title: string }) => void>()}
          second={vi.fn<(v: { title: string }) => void>()}
        />
      </RavandProvider>,
    )
    expect(
      screen
        .getByRole('button', { name: 'ذخیره' })
        .getAttribute('aria-keyshortcuts'),
    ).toBe('Control+S Control+Enter')
  })

  it('ignores a second Mod+S or requestSubmit while a submission is still pending', async () => {
    let finish: () => void = () => {}
    const save = vi.fn<() => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve
        }),
    )
    function PendingForm() {
      const form = useAppForm({
        defaultValues: { title: 'سفارش' },
        onSubmit: () => save(),
      })
      return (
        <Form form={form}>
          <form.AppField name="title">
            {(field) => <field.Input label="عنوان" />}
          </form.AppField>
          <form.SubmitButton />
        </Form>
      )
    }

    render(
      <RavandProvider
        locale="fa-IR"
        hotkeys={{ defaultOptions: { platform: 'windows' } }}
      >
        <PendingForm />
      </RavandProvider>,
    )

    const input = screen.getByRole('textbox', { name: 'عنوان' })
    const formEl = input.closest('form')!
    input.focus()

    fireEvent.keyDown(input, { key: 's', code: 'KeyS', ctrlKey: true })
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))

    // Second Mod+S and direct requestSubmit while still pending must not re-invoke onSubmit.
    fireEvent.keyDown(input, { key: 's', code: 'KeyS', ctrlKey: true })
    fireEvent.keyDown(input, { key: 'Enter', code: 'Enter', ctrlKey: true })
    formEl.requestSubmit()
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(save).toHaveBeenCalledTimes(1)

    // Once resolved, submitting again works.
    finish()
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'ذخیره' }) as HTMLButtonElement)
          .disabled,
      ).toBe(false),
    )
    fireEvent.keyDown(input, { key: 's', code: 'KeyS', ctrlKey: true })
    await waitFor(() => expect(save).toHaveBeenCalledTimes(2))
  })
})
