import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

import { useAppForm } from '../../formHook'
import { FieldRow } from './FieldRow'

it('aligns the fields at the top, so an error below one moves no other', () => {
  function Row() {
    const form = useAppForm({ defaultValues: { qty: 1 } })
    return (
      <FieldRow className="gap-4" data-testid="row">
        <form.AppField name="qty">
          {(field) => <field.NumberInput label="تعداد" />}
        </form.AppField>
        <button type="button">حذف</button>
      </FieldRow>
    )
  }
  render(<Row />)
  const row = screen.getByTestId('row')
  expect(row.dataset.slot).toBe('field-row')
  expect(row.className).toContain('items-start')
  expect(row.className).toContain('gap-4')
  expect(row.className).not.toContain('gap-2')
  // Only what has no label is moved down to the controls.
  const moved = row.querySelectorAll(
    ':scope > :not([data-slot=field-row], :has([data-slot=field-label]))',
  )
  expect([...moved]).toEqual([screen.getByRole('button', { name: 'حذف' })])
})
