import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../../test/renderApp'

describe('MainLayoutError', () => {
  it('shows «access denied» inside the panel shell, with the menu', async () => {
    renderApp('/reports')
    expect(await screen.findByText('دسترسی ندارید')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'سفارش‌ها' })).toBeTruthy()
    // The denied page is not in the menu.
    expect(screen.queryByRole('link', { name: 'گزارش‌ها' })).toBeNull()
  })
})
