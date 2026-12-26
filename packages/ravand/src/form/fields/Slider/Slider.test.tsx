import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderField } from '../../../test/renderField'

describe('Slider', () => {
  it('is labelled, shows the value and writes a number from the keyboard', async () => {
    const { submit, onSubmit } = renderField({
      defaultValue: 20,
      field: (f) => <f.Slider label="تخفیف" max={50} step={5} />,
    })
    // jsdom can't measure, so the slider keeps the thumb visibility:hidden (and a hidden element has
    // no accessible name); check the labelling itself.
    const thumbs = screen.getAllByRole('slider', { hidden: true })
    expect(thumbs).toHaveLength(1)
    const thumb = thumbs[0]
    const labelId = thumb.getAttribute('aria-labelledby')!
    expect(document.getElementById(labelId)?.textContent).toBe('تخفیف')
    expect(screen.getByText('۲۰')).toBeTruthy()
    fireEvent.keyDown(thumb, { key: 'ArrowRight' })
    submit()
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(expect.any(Number)),
    )
    expect([15, 25]).toContain(onSubmit.mock.calls[0][0])
  })

  it('shows Latin digits in an LTR panel', () => {
    renderField({
      locale: 'en-US',
      defaultValue: 20,
      field: (f) => <f.Slider label="Discount" />,
    })
    expect(screen.getByText('20')).toBeTruthy()
  })
})
