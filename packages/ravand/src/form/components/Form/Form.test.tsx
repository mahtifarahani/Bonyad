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
    <RavandProvider errors={errors}>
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
        <RavandProvider errors={errors}>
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
      <RavandProvider hotkeys={{ defaultOptions: { platform: 'windows' } }}>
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
      <RavandProvider hotkeys={{ defaultOptions: { platform: 'windows' } }}>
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
})
