import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { expect, it } from 'vitest'

const css = readFileSync(join(import.meta.dirname, 'phone-drawer.css'), 'utf8')

it('gives no phone drawer a fixed share of the screen, which leaves a short list half empty', () => {
  expect(css).not.toMatch(/^\s*(?:min-)?height:\s*[\d.]+d?vh/m)
})

it('keeps closing sheets opaque while they slide out', () => {
  expect(css).toMatch(
    /&:is\(\[data-starting-style\],\s*\[data-ending-style\]\)\s*\{\s*opacity:\s*1;/,
  )
})

it('hides a Drawer backdrop until UI SDK attaches its driver', () => {
  expect(css).toContain(':not([data-driver])')
})

it('releases pointer events on a closing viewport whose child has data-closed', () => {
  expect(css).toContain(':has(> [data-closed])')
})

it('applies backdrop-filter blur to top-layer phone sheet backdrops', () => {
  expect(css).toContain('backdrop-filter: blur(var(--blur-sm, 8px))')
})
