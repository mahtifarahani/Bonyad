import { expect, test } from 'vitest'

// Node imports must not require a module-scope document/localStorage.
test('icons, tool widgets and class utilities import without a DOM', async () => {
  const icons = await import('../../src/components/Icon/Icon.tsx')
  const widget = await import('../../src/chat/ActivityGroup.tsx')
  const { cn } = await import('tailwind-variants')
  expect(icons.icons).toBeTruthy()
  expect(widget.ActivityGroup).toBeTypeOf('function')
  expect(cn('px-2', 'px-4')).toBe('px-4')
})
