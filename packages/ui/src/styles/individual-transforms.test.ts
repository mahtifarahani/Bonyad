import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { transform } from 'lightningcss'
import { expect, it } from 'vitest'

/**
 * Tailwind and Vite minify an app's CSS with Lightning CSS, which drops `translate`, `scale` and
 * `rotate` when a `transform` without a variable follows them in the same rule: it takes them for
 * overridden, but `transform` never resets them. A phone's dialog then lay half off the screen, in
 * production only. The fix is to put them in a rule of their own, with another selector.
 */
const PROPERTY = /(?<![\w-])(?:translate|scale|rotate)\s*:/g

const count = (css: string) =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').match(PROPERTY)?.length ?? 0

const minify = (css: string) =>
  transform({
    filename: 'styles.css',
    code: Buffer.from(css),
    minify: true,
  }).code.toString()

it('still finds the minifier bug that the next test guards against', () => {
  expect(count(minify('a{translate:none;transform:none}'))).toBe(0)
})

for (const file of readdirSync(import.meta.dirname).filter((name) =>
  name.endsWith('.css'),
))
  it(`keeps every translate, scale and rotate of ${file} in a minified build`, () => {
    const css = readFileSync(join(import.meta.dirname, file), 'utf8')
    expect(count(minify(css))).toBe(count(css))
  })
