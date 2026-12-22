import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useBreadcrumbs } from './useBreadcrumbs'

describe('useBreadcrumbs', () => {
  it('prefers the route head title from loaderData over staticData.title and falls back when absent', async () => {
    function Trail() {
      const crumbs = useBreadcrumbs()
      return (
        <ol aria-label="trail">
          {crumbs.map((c) => (
            <li key={c.pathname}>
              {c.title} ({c.pathname})
            </li>
          ))}
        </ol>
      )
    }

    // A root title names the app (document title); it must not become a crumb.
    const root = createRootRoute({
      head: () => ({ meta: [{ title: 'Clinic app' }] }),
      component: () => <Outlet />,
    })
    const patients = createRoute({
      getParentRoute: () => root,
      path: '/patients',
      staticData: { title: 'Patients' },
      component: () => <Outlet />,
    })
    const detail = createRoute({
      getParentRoute: () => patients,
      path: '$id',
      staticData: { title: 'Patient file' },
      loader: ({ params }) =>
        params.id === '1' ? { name: 'Dr. Sara' } : { name: '' },
      head: ({ loaderData }) => ({
        meta: loaderData?.name ? [{ title: loaderData.name }] : undefined,
      }),
      component: () => <Outlet />,
    })
    const edit = createRoute({
      getParentRoute: () => detail,
      path: 'edit',
      staticData: { title: 'Edit' },
      component: Trail,
    })

    const routeTree = root.addChildren([
      patients.addChildren([detail.addChildren([edit])]),
    ])

    const router = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ['/patients/1/edit'] }),
    })
    const first = render(<RouterProvider router={router} />)
    expect(await screen.findByText('Dr. Sara (/patients/1)')).toBeTruthy()
    expect(screen.getByText('Patients (/patients)')).toBeTruthy()
    expect(screen.getByText('Edit (/patients/1/edit)')).toBeTruthy()
    expect(screen.queryByText(/Patient file/)).toBeNull()
    expect(screen.queryByText(/Clinic app/)).toBeNull()
    first.unmount()

    // When head produces no title, staticData.title is used as fallback.
    const fallbackRouter = createRouter({
      routeTree,
      history: createMemoryHistory({ initialEntries: ['/patients/2/edit'] }),
    })
    render(<RouterProvider router={fallbackRouter} />)
    expect(await screen.findByText('Patient file (/patients/2)')).toBeTruthy()
  })
})
