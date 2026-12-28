import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel, FieldTitle } from '@/components/ui/field'

describe('field patch', () => {
  it('is a group on its own, and none inside a label, where it would hide the name', () => {
    render(
      <>
        <Field data-testid="alone" />
        <FieldLabel htmlFor="news">
          <Field data-testid="card">
            <FieldTitle>خبرنامه</FieldTitle>
            <Checkbox id="news" />
          </Field>
        </FieldLabel>
      </>,
    )
    expect(screen.getByTestId('alone').getAttribute('role')).toBe('group')
    expect(screen.getByTestId('card').hasAttribute('role')).toBe(false)
    expect(screen.getByRole('checkbox', { name: 'خبرنامه' })).toBeTruthy()
  })
})
