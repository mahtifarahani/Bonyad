import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderPage } from '../../../test/renderPage'
import { AccessDeniedError } from '../../guard/guard'

function Broken(): never {
  throw new Error('سرور در دسترس نیست')
}
function Denied(): never {
  throw new AccessDeniedError()
}

describe('ErrorPage', () => {
  it("shows the error's message and a retry button", async () => {
    renderPage({ component: Broken })
    expect(
      await screen.findByRole('heading', { name: 'مشکلی پیش آمد' }),
    ).toBeTruthy()
    expect(screen.getByText('سرور در دسترس نیست')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'تلاش دوباره' })).toBeTruthy()
  })

  it('shows "access denied" for AccessDeniedError', async () => {
    renderPage({ component: Denied })
    expect(
      await screen.findByRole('heading', { name: 'دسترسی ندارید' }),
    ).toBeTruthy()
  })

  it('speaks English in an LTR panel', async () => {
    renderPage({ component: Denied, locale: 'en-US' })
    expect(
      await screen.findByRole('heading', { name: 'Access denied' }),
    ).toBeTruthy()
    expect(screen.getByText(/You don't have permission/)).toBeTruthy()
  })

  it('has an English retry button in an LTR panel', async () => {
    renderPage({ component: Broken, locale: 'en-US' })
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong' }),
    ).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy()
  })
})
