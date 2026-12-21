import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { RavandProvider } from '../../../app'
import { PendingPage } from './PendingPage'

describe('PendingPage', () => {
  it('shows a named spinner', () => {
    render(<PendingPage />)
    expect(screen.getByLabelText('در حال بارگذاری صفحه')).toBeTruthy()
  })

  it('names it in English in an LTR panel', () => {
    render(
      <RavandProvider dir="ltr" theme={false}>
        <PendingPage />
      </RavandProvider>,
    )
    expect(screen.getByLabelText('Loading page')).toBeTruthy()
  })
})
