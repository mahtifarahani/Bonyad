import type { AnyRoute } from '@tanstack/react-router'

import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'
import { TabLayout } from './TabLayout'

describe('TabLayout', () => {
  it('shows one tab per child route the user may open, in order, as links', async () => {
    renderApp('/orders/7')
    expect(
      await screen.findByRole('heading', { name: 'سفارش ORD-1000' }),
    ).toBeTruthy()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((tab) => tab.textContent)).toEqual(['خلاصه', 'اقلام'])
    expect(tabs[1].getAttribute('href')).toBe('/orders/7/items')
    expect(tabs[0].getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText('محتوای خلاصه')).toBeTruthy()
  })

  it('navigates to the clicked tab and marks it selected', async () => {
    const router = renderApp('/orders/7')
    fireEvent.click(await screen.findByRole('tab', { name: 'اقلام' }))
    expect(await screen.findByText('محتوای اقلام')).toBeTruthy()
    expect(router.state.location.pathname).toBe('/orders/7/items')
    expect(
      screen.getByRole('tab', { name: 'اقلام' }).getAttribute('aria-selected'),
    ).toBe('true')
  })

  it('moves focus with the arrow keys and stays on the page', async () => {
    const router = renderApp('/orders/7')
    const [first, second] = await screen.findAllByRole('tab')
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowLeft' })
    await waitFor(() => expect(document.activeElement).toBe(second))
    expect(router.state.location.pathname).toBe('/orders/7')
  })

  it('shows a tab that needs a permission to a user who has it', async () => {
    renderApp('/orders/7', ['orders.read', 'orders.audit'])
    expect(await screen.findByRole('tab', { name: 'تاریخچه' })).toBeTruthy()
  })

  it('works as `component: TabLayout`, with title and description from staticData', async () => {
    renderApp('/customers/3')
    expect(await screen.findByRole('heading', { name: 'مشتری' })).toBeTruthy()
    expect(screen.getByText('پروندهٔ مشتری')).toBeTruthy()
    expect(screen.getByRole('tab', { name: 'نمایه' })).toBeTruthy()
    expect(screen.getByText('محتوای نمایه')).toBeTruthy()
  })

  it('shows no empty tab bar when the route has no tabs to show', async () => {
    const router = renderApp('/orders')
    await waitFor(() => expect(router.state.status).toBe('idle'))
    const routes: Record<string, AnyRoute> = router.routesById
    const id = router.state.matches.at(-1)!.routeId
    routes[id].update({
      component: () => <TabLayout title="بدون تب">محتوا</TabLayout>,
    })
    await router.invalidate()
    expect(await screen.findByRole('heading', { name: 'بدون تب' })).toBeTruthy()
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('shows beforeTabs between the header and the tabs', async () => {
    const router = renderApp('/customers/3')
    await screen.findByText('پروندهٔ مشتری')
    const routes: Record<string, AnyRoute> = router.routesById
    routes['/app/customers/$id'].update({
      component: () => <TabLayout beforeTabs={<p>گام ۲ از ۳</p>} />,
    })
    await router.invalidate()
    const steps = await screen.findByText('گام ۲ از ۳')
    const after = Node.DOCUMENT_POSITION_FOLLOWING
    expect(
      screen.getByRole('heading').compareDocumentPosition(steps) & after,
    ).toBeTruthy()
    expect(
      steps.compareDocumentPosition(screen.getByRole('tablist')) & after,
    ).toBeTruthy()
  })

  it('lets an explicit description win over staticData', async () => {
    const router = renderApp('/customers/3')
    await screen.findByText('پروندهٔ مشتری')
    // The same route, rendered with a description prop.
    const routes: Record<string, AnyRoute> = router.routesById
    routes['/app/customers/$id'].update({
      component: () => <TabLayout description="توضیح صریح" />,
    })
    await router.invalidate()
    expect(await screen.findByText('توضیح صریح')).toBeTruthy()
    expect(screen.queryByText('پروندهٔ مشتری')).toBeNull()
  })

  it('stops a tab that is a form at the wide width, and nothing else', async () => {
    renderApp('/orders/7/items')
    const content = (await screen.findByText('محتوای اقلام')).parentElement!
    expect(content.dataset.slot).toBe('tab-layout-content')
    const limited = /\[(:is\(.+)\]:max-w-6xl/.exec(content.className)![1]
    const matches = (html: string) => {
      content.innerHTML = html
      const selector = limited.replaceAll('&', '[data-slot=tab-layout-content]')
      return [...document.querySelectorAll(selector)].map((el) => el.id)
    }
    const card = (id: string, inner: string) =>
      `<div id="${id}" data-slot="card"><div data-slot="card-content">${inner}</div></div>`
    expect(matches('<form id="form"></form>')).toEqual(['form'])
    expect(matches(card('card', '<form></form>'))).toEqual(['card'])
    expect(
      matches(
        '<section data-slot="page-layout"><form id="form"></form></section>',
      ),
    ).toEqual(['form'])
    expect(matches(card('list', '<table></table>'))).toEqual([])
    expect(matches(`<div>${card('grid', '<form></form>')}</div>`)).toEqual([])
  })
})
