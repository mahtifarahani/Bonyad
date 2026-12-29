import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  SegmentedControl,
  SegmentedControlItem,
} from '@/components/bonyad/segmented-control'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel, FieldTitle } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'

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

  it.each(['vertical', 'responsive'] as const)(
    'keeps compact controls out of the full-width rule in a %s field',
    (orientation) => {
      render(
        <Field data-testid="field" orientation={orientation}>
          <FieldLabel htmlFor="amount">مبلغ کل</FieldLabel>
          <Input id="amount" />
          <SegmentedControl aria-label="شدت" value="high" className="w-fit">
            <SegmentedControlItem value="low">کم</SegmentedControlItem>
            <SegmentedControlItem value="high">زیاد</SegmentedControlItem>
          </SegmentedControl>
          <Switch aria-label="فعال" />
          <Checkbox aria-label="خبرنامه" />
        </Field>,
      )
      const widthRule = screen
        .getByTestId('field')
        .className.split(' ')
        .find((name) => name.startsWith('*:not-[') && name.endsWith(':w-full'))
      expect(widthRule).toBeDefined()
      const selector = widthRule?.slice('*:not-['.length, -']:w-full'.length)
      const fullWidth = (element: HTMLElement) => !element.matches(selector!)

      expect(fullWidth(screen.getByRole('textbox', { name: 'مبلغ کل' }))).toBe(
        true,
      )
      expect(fullWidth(screen.getByRole('radiogroup', { name: 'شدت' }))).toBe(
        false,
      )
      expect(fullWidth(screen.getByRole('switch', { name: 'فعال' }))).toBe(
        false,
      )
      expect(fullWidth(screen.getByRole('checkbox', { name: 'خبرنامه' }))).toBe(
        false,
      )

      const label = screen.getByText('مبلغ کل')
      expect(fullWidth(label)).toBe(false)
      expect(label.className).toContain('w-fit')
      expect(label.className).toContain('has-[>[data-slot=field]]:w-full')
    },
  )
})
