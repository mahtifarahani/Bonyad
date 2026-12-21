import { expect, test } from 'vitest'
import { cn } from 'tailwind-variants'

// The shell uses Bonyad's class helpers: cn from tailwind-variants, with Tailwind's own scale.
test('cn keeps a text size next to a text colour', () => {
  expect(cn('text-sm text-muted-foreground')).toBe(
    'text-sm text-muted-foreground',
  )
})
test('cn lets the later text size win', () => {
  expect(cn('text-xs', 'text-sm')).toBe('text-sm')
})
