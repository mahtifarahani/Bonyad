import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Checkbox } from '@/components/ui/checkbox'

describe('Checkbox', () => {
  it('renders a check icon when checked and a minus icon with primary styling when indeterminate', () => {
    const { rerender } = render(<Checkbox aria-label="انتخاب همه" checked />)
    const checkbox = screen.getByRole('checkbox', { name: 'انتخاب همه' })
    expect(checkbox.getAttribute('aria-checked')).toBe('true')
    expect(checkbox.querySelector('.tabler-icon-check')).not.toBeNull()
    expect(checkbox.querySelector('.tabler-icon-minus')).toBeNull()

    rerender(<Checkbox aria-label="انتخاب همه" checked={false} indeterminate />)
    expect(checkbox.getAttribute('aria-checked')).toBe('mixed')
    expect(checkbox.hasAttribute('data-indeterminate')).toBe(true)
    expect(checkbox.className).toContain('data-indeterminate:bg-primary')
    expect(checkbox.className).toContain(
      'data-indeterminate:text-primary-foreground',
    )
    expect(checkbox.querySelector('.tabler-icon-minus')).not.toBeNull()
    expect(checkbox.querySelector('.tabler-icon-check')).toBeNull()
  })
})
