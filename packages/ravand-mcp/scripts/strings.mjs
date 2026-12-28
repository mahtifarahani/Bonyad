// The English texts of Ravand and @bonyad/ui → data/strings.json. `ravand add panel --locale ar-EG`
// writes them into the panel's strings.ts to be translated, so no key can be forgotten.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..')
const read = (path) => readFileSync(join(root, 'packages', path), 'utf8')

/** The body of the object literal that follows `start`, up to the line with only `end`. */
function body(source, start, end) {
  const from = source.indexOf(start)
  const to = source.indexOf(`\n${end}\n`, from)
  if (from === -1 || to === -1) throw new Error(`strings: "${start}" not found`)
  return source.slice(from + start.length, to)
}

const ravand = body(
  read('ravand/src/app/strings.ts'),
  'const english = (formatters: Formatters): RavandStrings => ({\n  ...format(formatters),\n',
  '})',
).replaceAll('formatters.formatNumber', 'formatNumber')

const ui = [
  ...body(
    read('ui/src/lib/ui-strings.tsx'),
    'export const faUiStrings: UiStrings = {\n',
    '}',
  ).matchAll(/^ {2}(?:(\w+)|'((?:\\.|[^'\\])+)'|"((?:\\.|[^"\\])+)"):/gm),
].map(([, word, single, double]) => word ?? single ?? double)

if (/formatters/.test(ravand) || ui.length < 50)
  throw new Error('strings: the shape of the sources changed')

writeFileSync(
  join(root, 'packages/ravand-mcp/data/strings.json'),
  JSON.stringify({ ravand: ravand.trim(), ui }, null, 2),
)
