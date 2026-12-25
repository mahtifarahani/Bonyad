import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../../app'
import { Form } from '../../components/Form/Form'
import { useAppForm } from '../../formHook'
import { useLeaveGuard } from './useLeaveGuard'

const QUESTION = 'تغییرات ذخیره نشده‌اند'

function renderPage(
  save: (navigateAway: () => Promise<void>) => Promise<unknown>,
) {
  const root = createRootRoute({
    component: () => (
      <RavandProvider locale="fa-IR">
        <Outlet />
      </RavandProvider>
    ),
  })
  const done = createRoute({
    getParentRoute: () => root,
    path: '/done',
    component: () => <p>صفحهٔ بعد</p>,
  })
  const page = createRoute({
    getParentRoute: () => root,
    path: '/',
    component: function Page() {
      const navigate = page.useNavigate()
      const form = useAppForm({
        defaultValues: { title: '' },
        onSubmit: () => save(() => navigate({ to: '/done' })),
      })
      useLeaveGuard(form)
      return (
        <>
          <Link to="/done">بعدی</Link>
          <Form form={form}>
            <form.AppField name="title">
              {(f) => <f.Input label="عنوان" />}
            </form.AppField>
            <form.SubmitButton />
          </Form>
        </>
      )
    },
  })
  const router = createRouter({
    routeTree: root.addChildren([page, done]),
    history: createMemoryHistory(),
  })
  render(<RouterProvider router={router} />)
}

const edit = async (value = 'سفارش') =>
  fireEvent.change(await screen.findByRole('textbox', { name: 'عنوان' }), {
    target: { value },
  })

describe('useLeaveGuard', () => {
  it('asks before leaving a dirty form; «ماندن» stays, «خروج» leaves', async () => {
    renderPage(async () => {})
    await edit()

    fireEvent.click(screen.getByRole('link', { name: 'بعدی' }))
    expect(await screen.findByText(QUESTION)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'ماندن' }))
    await waitFor(() => expect(screen.queryByText(QUESTION)).toBeNull())
    expect(screen.queryByText('صفحهٔ بعد')).toBeNull()

    fireEvent.click(screen.getByRole('link', { name: 'بعدی' }))
    fireEvent.click(await screen.findByRole('button', { name: 'خروج' }))
    expect(await screen.findByText('صفحهٔ بعد')).toBeTruthy()
  })

  it('does not ask when the form is clean', async () => {
    renderPage(async () => {})
    fireEvent.click(await screen.findByRole('link', { name: 'بعدی' }))
    expect(await screen.findByText('صفحهٔ بعد')).toBeTruthy()
    expect(screen.queryByText(QUESTION)).toBeNull()
  })

  // Regression: the success path of onSubmit navigates while the form is still submitting.
  it('stays inactive while submitting, so onSubmit can navigate away', async () => {
    renderPage((navigateAway) => navigateAway())
    await edit()
    fireEvent.click(screen.getByRole('button', { name: 'ذخیره' }))
    expect(await screen.findByText('صفحهٔ بعد')).toBeTruthy()
    expect(screen.queryByText(QUESTION)).toBeNull()
  })

  it('is quiet after a save, and asks again once the saved form is edited', async () => {
    renderPage(async () => {})
    await edit()
    const save = screen.getByRole('button', { name: 'ذخیره' })
    fireEvent.click(save)
    await waitFor(() => expect(save.getAttribute('aria-busy')).toBeNull())
    await edit('سفارش دوم')

    fireEvent.click(screen.getByRole('link', { name: 'بعدی' }))
    expect(await screen.findByText(QUESTION)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'ماندن' }))
    await waitFor(() => expect(screen.queryByText(QUESTION)).toBeNull())

    fireEvent.click(save)
    await waitFor(() => expect(save.getAttribute('aria-busy')).toBeNull())
    fireEvent.click(screen.getByRole('link', { name: 'بعدی' }))
    expect(await screen.findByText('صفحهٔ بعد')).toBeTruthy()
    expect(screen.queryByText(QUESTION)).toBeNull()
  })
})
