import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderPage } from '../../../test/renderPage'

const Page = () => <p>صفحه</p>

describe('NotFoundPage', () => {
  it('is the router default for an unknown URL', async () => {
    renderPage({ component: Page, url: '/nowhere' })
    expect(
      await screen.findByRole('heading', { name: 'صفحه پیدا نشد' }),
    ).toBeTruthy()
  })

  it('speaks English in an LTR panel', async () => {
    renderPage({ component: Page, url: '/nowhere', locale: 'en-US' })
    expect(
      await screen.findByRole('heading', { name: 'Page not found' }),
    ).toBeTruthy()
    expect(
      screen.getByText(
        'Check the address, or open another page from the menu.',
      ),
    ).toBeTruthy()
  })
})
