import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  analyzeRecipeDependencies,
  buildRavandManifest,
  RAVAND_RULES,
  recipePlaceholders,
  SINGLE_LANGUAGE_NOTE,
} from './ravand.mjs'
import { renderRavand, renderUi } from './render.mjs'
import {
  exportEntries,
  findDeclaration,
  objectEntries,
  parseJsdoc,
  tvConfigs,
} from './source.mjs'
import { readUiTypes } from './types.mjs'
import {
  buildUiManifest,
  CHART_OPTIONS,
  cleanShadcnExample,
  parseShadcnExample,
  oklchToHex,
} from './ui.mjs'
import { SAME_WORDS, SYNONYMS } from './words.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const ui = buildUiManifest(root)
const ravand = buildRavandManifest(root)
const uiDocs = renderUi(ui)
const ravandDocs = renderRavand(ravand)
const uiComponent = (name) => ui.components.find((c) => c.name === name)
const ravandExport = (name) =>
  ravand.modules.flatMap((m) => m.exports).find((e) => e.name === name)

test('every ui component file is in the manifest, with a description', () => {
  const files = ['ui', 'bonyad'].flatMap((dir) =>
    readdirSync(join(root, 'packages/ui/src/components', dir)).filter(
      (file) => file.endsWith('.tsx') && !/\.(test|stories)\./.test(file),
    ),
  )
  assert.equal(ui.components.length, files.length)
  for (const component of ui.components) {
    assert.ok(component.description, `${component.name} has no description`)
    assert.ok(component.exports.length, `${component.name} has no exports`)
  }
})

test('every locked shadcn component is described in shadcn-components.json', () => {
  const lock = JSON.parse(
    readFileSync(join(root, 'packages/ui/shadcn.lock.json'), 'utf8'),
  )
  const described = JSON.parse(
    readFileSync(
      join(root, 'tooling/knowledge/shadcn-components.json'),
      'utf8',
    ),
  )
  for (const name of lock.components)
    assert.ok(described.components[name], `${name} missing`)
})

test('additions carry an example and a story', () => {
  for (const component of ui.components.filter((c) => c.kind === 'addition')) {
    assert.equal(component.category, 'Bonyad additions')
    assert.ok(component.examples.length, `${component.name} has no @example`)
    assert.ok(component.stories.length, `${component.name} has no story`)
  }
})

test('button variants come from its tv() config', () => {
  const button = ui.components.find((c) => c.name === 'button')
  const config = button.variants.find((v) => v.name === 'buttonVariants')
  assert.ok(config.variants.variant.includes('destructive'))
  assert.equal(config.defaults.size, 'default')
})

test('every ravand value export is documented, with a signature', () => {
  for (const module of ravand.modules) {
    for (const entry of module.exports) {
      assert.ok(
        entry.signature,
        `${module.name}.${entry.name} has no signature`,
      )
      if (entry.kind === 'function')
        assert.ok(
          entry.description,
          `${module.name}.${entry.name} has no TSDoc`,
        )
    }
  }
})

test('recipes carry their demo files', () => {
  assert.ok(ravand.recipes.length >= 9)
  for (const recipe of ravand.recipes)
    for (const file of recipe.files) assert.ok(file.code.length > 0)
})

test('every recipe local import is provided by a recipe, marked placeholder, or generated', () => {
  const demoRoot = join(root, 'apps/demo')
  const placeholders = recipePlaceholders(root)
  const { missing, usedPlaceholders } = analyzeRecipeDependencies(
    ravand.recipes,
    demoRoot,
    placeholders,
  )
  assert.deepEqual(
    missing,
    [],
    `Unprovided recipe imports:\n${missing.map((m) => `  ${m.recipe}: ${m.from} -> ${m.specifier} (${m.resolvedPath})`).join('\n')}`,
  )
  for (const key of Object.keys(placeholders)) {
    const normalized = key.startsWith('src/') ? key : `src/${key}`
    assert.ok(
      usedPlaceholders.has(normalized),
      `unused placeholder in recipes.json: ${key}`,
    )
  }

  const synthetic = analyzeRecipeDependencies(
    [
      {
        slug: 'broken',
        files: [
          {
            path: 'src/modules/Broken/Page.tsx',
            code: "import { x } from '@/modules/Nope/missing'\nimport { routeTree } from '@/routeTree.gen'\n",
          },
        ],
      },
    ],
    demoRoot,
  )
  assert.equal(synthetic.missing.length, 1)
  assert.equal(synthetic.missing[0].specifier, '@/modules/Nope/missing')
  assert.deepEqual(synthetic.dependenciesBySlug.get('broken'), [
    {
      importPath: '@/routeTree.gen',
      path: 'src/routeTree.gen.ts',
      generated: true,
    },
  ])
})

test('recipes stay lean, never serve demo vite.config, and render dependencies', () => {
  const setup = ravand.recipes.find((r) => r.slug === 'setup')
  assert.ok(setup)
  const setupPaths = setup.files.map((f) => f.path)
  assert.ok(
    !setupPaths.includes('vite.config.ts'),
    'setup must not serve demo vite.config.ts',
  )
  for (const required of [
    'src/styles/index.css',
    'src/modules/Panel/components/PanelShell/PanelShell.tsx',
    'src/modules/API/client.ts',
  ])
    assert.ok(setupPaths.includes(required), `setup misses ${required}`)
  assert.match(setup.points[0], /ravand_scaffold.*panel/)
  assert.ok(
    setup.dependencies?.some(
      (d) => d.importPath === '@/routeTree.gen' && d.generated,
    ),
    'setup should list routeTree.gen as generated',
  )
  assert.match(ravandDocs.docs['recipes/setup.md'], /```css\n@import/)
  assert.match(ravandDocs.docs['recipes/setup.md'], /## Other files used/)
  assert.match(
    ravandDocs.docs['recipes/setup.md'],
    /`@\/routeTree\.gen` is generated/,
  )
  assert.match(
    ravandDocs.docs['recipes/offset-list.md'],
    /`@\/modules\/API\/client` is in the \[`setup`\]\(setup\.md\) recipe/,
  )
  assert.match(
    ravandDocs.docs['recipes/denied.md'],
    /`@\/modules\/Reports\/Page`: your own page/,
  )
  for (const slug of ['offset-list', 'form', 'tabs', 'bulk-and-row-actions']) {
    assert.ok(
      ravandDocs.docs[`recipes/${slug}.md`].includes(SINGLE_LANGUAGE_NOTE),
      `${slug} should include the automatic one-language note`,
    )
  }
  assert.ok(
    !ravandDocs.docs['recipes/mock-api.md'].includes(SINGLE_LANGUAGE_NOTE),
    'mock-api does not import demo i18n and should not include the note',
  )

  for (const recipe of ravand.recipes) {
    if (recipe.slug === 'mock-api') continue
    const chars = recipe.files.reduce((sum, f) => sum + f.code.length, 0)
    assert.ok(
      chars <= 26_000,
      `recipe ${recipe.slug} is ${chars} chars (limit 26,000)`,
    )
  }

  const mockApi = ravand.recipes.find((r) => r.slug === 'mock-api')
  assert.ok(mockApi)
  const mockPaths = mockApi.files.map((f) => f.path)
  for (const required of [
    'src/mocks/browser.ts',
    'src/mocks/handlers/index.ts',
    'src/mocks/handlers/orders.ts',
    'src/mocks/handlers/logs.ts',
    'src/mocks/db.ts',
  ])
    assert.ok(mockPaths.includes(required), `mock-api misses ${required}`)
  assert.ok(
    mockApi.points.some((p) => p.includes('pnpm exec msw init public --save')),
    'mock-api should mention pnpm exec msw init public --save',
  )
})

test('page ideas are split by section, each with a summary and no code', () => {
  assert.equal(ravand.pageIdeas[0].slug, 'start-here')
  for (const idea of ravand.pageIdeas) {
    assert.ok(
      idea.summary && !idea.summary.startsWith('-'),
      `${idea.slug} does not open with a summary`,
    )
    assert.ok(!idea.body.includes('```'), `${idea.slug} has code`)
    assert.ok(idea.body.length <= 4 * 1024, `${idea.slug} is too long`)
  }
})

test('llms.txt links every doc it renders', () => {
  for (const rendered of [renderUi(ui), renderRavand(ravand)]) {
    for (const path of Object.keys(rendered.docs)) {
      assert.ok(
        rendered['llms.txt'].includes(`docs/${path}`),
        `llms.txt misses docs/${path}`,
      )
    }
  }
})

test('source readers', () => {
  const text = `/** Adds.\n * @example\n * add(1, 2) // 3\n */\nexport function add(a: number, b: number): { sum: number } {\n  return { sum: a + b }\n}\n`
  const found = findDeclaration(text, 'add')
  assert.equal(found.jsdoc.description, 'Adds.')
  assert.deepEqual(found.jsdoc.examples, ['add(1, 2) // 3'])
  assert.equal(
    found.source,
    'export function add(a: number, b: number): { sum: number }',
  )
  assert.deepEqual(parseJsdoc(' * @deprecated use b\n').tags, {
    deprecated: 'use b',
  })
  const [config] = tvConfigs(
    `const v = tv({ base: 'x', variants: { size: { sm: 'a', 'icon-lg': 'b' } }, defaultVariants: { size: 'sm' } })`,
  )
  assert.deepEqual(config.variants, { size: ['sm', 'icon-lg'] })
  assert.deepEqual(config.defaults, { size: 'sm' })
})

test('type aliases with function types end at their own declaration', () => {
  const text = [
    'type Props = Omit<Base, "x"> & {',
    '  onValueChange?: (value: string | null) => void',
    '}',
    '',
    'function Picker({ value }: Props) {',
    '  const [open, setOpen] = React.useState(false)',
    '}',
  ].join('\n')
  const found = findDeclaration(text, 'Props')
  assert.match(found.source, /onValueChange/)
  assert.doesNotMatch(found.source, /useState|function Picker/)
})

test('no signature or props leak implementation code', () => {
  const leaks = [
    /useState\(/,
    /useRef\(/,
    /\bexport function\b[\s\S]*\{\s*$/,
    /= \{\s*$/,
  ]
  const check = (label, text) => {
    if (!text) return
    for (const leak of leaks)
      assert.doesNotMatch(text, leak, `${label} leaks implementation: ${leak}`)
    assert.doesNotMatch(
      text,
      /\n(?:export\s+)?function\s/,
      `${label} runs into a following function`,
    )
  }
  for (const c of ui.components) {
    check(`${c.name} props`, c.props)
    for (const entry of c.additionalExports ?? [])
      check(`${c.name}.${entry.name}`, entry.signature)
  }
  for (const fn of ui.locale) check(`locale.${fn.name}`, fn.signature)
  for (const fn of ui.persian) check(`persian.${fn.name}`, fn.signature)
  for (const module of ravand.modules)
    for (const entry of module.exports)
      check(`${module.name}.${entry.name}`, entry.signature)
  for (const name of ['FilterBinding', 'ConfirmButtonProps'])
    assert.doesNotMatch(
      ravandExport(name).signature,
      /export (?:interface|function)/,
    )
})

test('destructured and object consts get informative signatures', () => {
  assert.match(
    ravandExport('useAppTable').signature,
    /createTableHook\(ravandTableOptions\)/,
  )
  assert.match(ravandExport('useAppTable').signature, /table\.DataTable\b/)
  assert.match(ravandExport('useAppTable').signature, /cell\.MoneyCell\b/)
  assert.match(
    ravandExport('createAppColumnHelper').signature,
    /header\.DataTableColumnHeader/,
  )
  // The column-label check rejects DataTableColumnHeader without meta.label.
  assert.match(
    ravandExport('useAppTable').signature,
    /header: 'Title'[\s\S]*meta: \{ label:/,
  )
  assert.match(ravandExport('useCellContext').signature, /useCellContext\(\)/)
  const form = ravandExport('useAppForm').signature
  for (const member of [
    'form.AppField',
    'form.Subscribe',
    'form.SubmitButton',
    'field.DatePicker',
  ])
    assert.ok(form.includes(member), `useAppForm misses ${member}`)
  assert.match(
    ravandExport('ravandFieldComponents').signature,
    /\{ Input, Textarea,/,
  )
  for (const module of ravand.modules)
    for (const entry of module.exports)
      assert.doesNotMatch(entry.signature, /^export const \{$/m, entry.name)
})

test('number and money inputs show onValueChange, and useNumberInput is documented', () => {
  for (const name of ['number-input', 'money-input'])
    assert.match(
      uiComponent(name).props,
      /onValueChange\?: \(value: number \| null\) => void/,
    )
  const extra = uiComponent('number-input').additionalExports.map((e) => e.name)
  assert.ok(extra.includes('useNumberInput'))
  assert.match(uiDocs.docs['number-input.md'], /### useNumberInput/)
})

test('value and type exports are apart, and Import: lines are valid', () => {
  assert.deepEqual(uiComponent('button').valueExports, [
    'Button',
    'buttonVariants',
  ])
  assert.deepEqual(uiComponent('date-picker').typeExports, ['DatePickerProps'])
  assert.ok(uiComponent('number-input').valueExports.includes('useNumberInput'))
  for (const name of ['defineChart', 'barY', 'scaleBand', 'tooltip'])
    assert.ok(
      uiComponent('chart').valueExports.includes(name),
      `chart valueExports misses ${name}`,
    )
  assert.match(
    uiDocs.docs['chart.md'],
    /scale:\s*scaleLinear\(\)\.domain\(\[0,\s*max\]\)/,
  )
  assert.match(
    uiDocs.docs['alert.md'],
    /<Alert color="warning"><IconAlertTriangle \/>/,
  )
  for (const c of ui.components) {
    const doc = uiDocs.docs[`${c.name}.md`]
    const importLine = /^- Import: `import \{ ([^}]*) \}/m.exec(doc)?.[1] ?? ''
    for (const name of importLine.split(', ')) {
      assert.doesNotMatch(
        name,
        /Props$/,
        `${c.name}: ${name} in a value import`,
      )
      assert.ok(
        !c.typeExports.includes(name),
        `${c.name}: type ${name} in a value import`,
      )
    }
    for (const name of c.valueExports)
      assert.ok(
        importLine.split(', ').includes(name),
        `${c.name}: Import misses ${name}`,
      )
    if (c.typeExports.length)
      assert.ok(
        doc.includes(
          `- Type import: \`import type { ${c.typeExports.join(', ')} }`,
        ),
        c.name,
      )
  }
  assert.match(
    uiDocs.docs['button.md'],
    /^- Import: `import \{ Button, buttonVariants \}/m,
  )
  assert.deepEqual(
    exportEntries(
      "type A = string\nexport { b, type C }\nexport type { A }\nexport interface D {}\nexport { e, type F } from 'pkg'\n",
    ),
    [
      { name: 'b', isType: false },
      { name: 'C', isType: true },
      { name: 'A', isType: true },
      { name: 'e', isType: false },
      { name: 'F', isType: true },
      { name: 'D', isType: true },
    ],
  )
})

test('component pages are compact; full examples are a separate doc', () => {
  const sizes = ui.components
    .map((c) => Buffer.byteLength(uiDocs.docs[`${c.name}.md`]))
    .sort((a, b) => a - b)
  // `chart` has TanStack Charts' marks too, which no other page has.
  for (const c of ui.components) {
    const max = c.name === 'chart' ? 9 : 8
    assert.ok(
      Buffer.byteLength(uiDocs.docs[`${c.name}.md`]) <= max * 1024,
      `${c.name}.md is over ${max} KB`,
    )
  }
  assert.ok(
    sizes[Math.floor(sizes.length / 2)] <= 3 * 1024,
    'median page over 3 KB',
  )
  for (const c of ui.components.filter((entry) => entry.exampleNames?.length)) {
    const examples = uiDocs.docs[`${c.name}.examples.md`]
    assert.ok(examples, `${c.name}.examples.md missing`)
    assert.doesNotMatch(
      examples,
      /<\/?Example(?:Wrapper)?\b|from ['"]\.\/example['"]/,
    )
  }
  const button = uiComponent('button')
  assert.ok(button.exampleNames.length > 1)
  assert.ok(button.compactExample.split('\n').length <= 35)
  assert.match(button.compactExample, /^import \{ Button/)
})

test('shadcn example parser drops the Storybook wrappers', () => {
  const parsed = parseShadcnExample(
    [
      'import { Example, ExampleWrapper } from "./example"',
      'import { Button } from "@bonyad/ui/button"',
      'import { Badge } from "@bonyad/ui/badge"',
      '',
      'export default function ButtonExample() {',
      '  return <ExampleWrapper><Basic /></ExampleWrapper>',
      '}',
      '',
      'const labels = ["a"]',
      '',
      'function Basic() {',
      '  return (',
      '    <Example title="Basic">',
      '      <Button>{labels[0]}</Button>',
      '    </Example>',
      '  )',
      '}',
    ].join('\n'),
  )
  assert.deepEqual(parsed.exampleNames, ['Basic'])
  assert.doesNotMatch(parsed.compactExample, /Example|Badge/)
  assert.match(
    parsed.compactExample,
    /import \{ Button \} from '@bonyad\/ui\/button'/,
  )
  assert.match(parsed.compactExample, /const labels/)
})

test('shadcn examples carry nothing of the registry', () => {
  assert.equal(
    cleanShadcnExample(
      `<p className="mb-4 style-lyra:mb-2 *:style-vega:[a:hover]:p-1 flex">`,
    ),
    '<p className="mb-4 flex">',
  )
  assert.equal(cleanShadcnExample(`<p className="style-lyra:mb-2">`), '<p>')
  for (const c of ui.components.filter((entry) => entry.kind === 'shadcn')) {
    const docs = `${uiDocs.docs[`${c.name}.md`]}\n${uiDocs.docs[`${c.name}.examples.md`] ?? ''}`
    assert.doesNotMatch(docs, /\bstyle-[a-z]+:/, c.name)
    assert.doesNotMatch(docs, /className="(?: |[^"]* "|")/, c.name)
    assert.doesNotMatch(
      docs,
      /next\/(?:image|link)|<Image\b|unsplash|avatar\.vercel|github\.com/,
      c.name,
    )
    for (const title of c.exampleNames ?? [])
      assert.doesNotMatch(title, /asChild/, c.name)
    // React is imported where it is used.
    if (/\bReact\./.test(c.compactExample ?? ''))
      assert.match(
        c.compactExample,
        /^import \* as React from 'react'/m,
        c.name,
      )
  }
  assert.ok(uiComponent('badge').exampleNames.includes('پیوند با render'))
})

test('an example is one element, or a fragment of several', () => {
  const parse = (body) =>
    parseShadcnExample(
      `function A() {\n  return (\n    <Example title="A">\n${body}\n    </Example>\n  )\n}\n`,
    ).compactExample
  assert.equal(
    parse('      <div>\n        <b />\n      </div>'),
    'function A() {\n  return (\n    <div>\n      <b />\n    </div>\n  )\n}',
  )
  assert.equal(parse('      <b />').includes('<>'), false)
  assert.ok(parse('      <b />\n      <b />').includes('<>'))
  assert.ok(
    parse('      <b>\n      </b>\n      <b>\n      </b>').includes('<>'),
  )
  assert.ok(parse('      {items}').includes('<>'))
})

test('direction, theme, progress and date-picker answer what builders asked', () => {
  const { docs } = uiDocs
  assert.match(docs['direction.md'], /direction\?: 'rtl' \| 'ltr'/)
  assert.match(docs['direction.md'], /<DirectionProvider direction="ltr">/)
  assert.match(docs['direction.md'], /<DirectionProvider direction="rtl">/)
  assert.match(docs['theme.md'], /class `dark` on `<html>`/)
  assert.match(docs['theme.md'], /:root:not\(\.dark\) \{/)
  // What each colour is for, with its hex: an agent can't see a name or an oklch() value.
  assert.equal(oklchToHex('oklch(1 0 0)'), '#ffffff')
  assert.equal(oklchToHex('oklch(1 0 0 / 8%)'), undefined)
  for (const { name, use, light, dark } of ui.theme.colours) {
    assert.match(`${light} ${dark}`, /^#[0-9a-f]{6} #[0-9a-f]{6}$/, name)
    assert.ok(
      docs['theme.md'].includes(
        `| \`${name}\` | ${use} | \`${light}\` | \`${dark}\` |`,
      ),
      name,
    )
  }
  for (const name of ['success', 'warning', 'info']) {
    assert.ok(ui.theme.classes.includes(name), name)
    assert.ok(ui.theme.classes.includes(`${name}-foreground`), name)
  }
  for (const token of Object.keys(ui.theme.light))
    assert.ok(docs['theme-tokens.md'].includes(`\`--${token}\``), token)
  assert.match(uiComponent('progress').compactExample, /<ProgressLabel>/)
  for (const bar of docs['progress.examples.md'].match(/<Progress [^>]*\/>/g))
    assert.match(bar, /aria-label=/)
  assert.match(
    docs['date-picker.md'],
    /\{ before: new Date\(\) \}, \{ dayOfWeek: \[5\] \}/,
  )
})

test('command, sheet, toggle-group and table say what their code hides', () => {
  const { docs } = uiDocs
  for (const part of [
    'title?: string',
    'description?: string',
    'showCloseButton?',
  ])
    assert.ok(docs['command.md'].includes(part), part)
  assert.match(
    docs['sheet.md'],
    /side\?: 'top' \| 'right' \| 'bottom' \| 'left'/,
  )
  assert.match(docs['sheet.md'], /no `start` \/ `end`/)
  assert.match(docs['toggle-group.md'], /value\?: string\[\]/)
  assert.match(uiComponent('toggle-group').compactExample, /value=\{\[view\]\}/)
  assert.match(docs['table.md'], /whitespace-normal/)
  // The hand-written types agree with the source.
  const source = (name) =>
    readFileSync(
      join(root, `packages/ui/src/components/ui/${name}.tsx`),
      'utf8',
    )
  assert.match(source('command'), /showCloseButton = false/)
  assert.match(
    source('sheet'),
    /side\?: "top" \| "right" \| "bottom" \| "left"/,
  )
  assert.match(source('toggle-group'), /spacing = 2,/)
  assert.match(source('table'), /whitespace-nowrap/)
})

test('locale component, lib/locale and lib/persian docs are complete', () => {
  const locale = uiComponent('locale')
  assert.ok(locale, 'locale component missing')
  assert.equal(locale.category, 'Bonyad additions')
  assert.ok(locale.valueExports.includes('LocaleProvider'))
  assert.ok(locale.valueExports.includes('useLocale'))
  assert.match(uiDocs.docs['locale.md'], /LocaleProvider/)
  assert.match(uiDocs.docs['locale.md'], /### useLocale/)
  assert.match(uiDocs.docs['locale.md'], /formatMoney/)

  for (const name of [
    'createFormatters',
    'localeDirection',
    'resolveLocale',
    'moneyUnit',
    'toLatinDigits',
    'isISODate',
    'toISODate',
    'parseISODate',
  ]) {
    const entry = ui.locale.find((fn) => fn.name === name)
    assert.ok(entry?.signature, `lib/locale missing signature for ${name}`)
    assert.ok(entry?.description, `lib/locale missing description for ${name}`)
    assert.ok(entry?.examples.length, `lib/locale missing @example for ${name}`)
    assert.match(uiDocs.docs['lib-locale.md'], new RegExp(`^## ${name}$`, 'm'))
  }
  // lib/persian re-exports ISO helpers and toLatinDigits from lib/locale with full docs.
  for (const name of [
    'isISODate',
    'parseISODate',
    'toISODate',
    'toLatinDigits',
    'toPersianDigits',
    'formatNumber',
    'formatMoney',
    'numberToWords',
    'formatDate',
    'parseJalaliDate',
    'formatRelative',
  ]) {
    const entry = ui.persian.find((fn) => fn.name === name)
    assert.ok(entry?.signature, `lib/persian missing signature for ${name}`)
    assert.ok(entry?.description, `lib/persian missing description for ${name}`)
    assert.ok(
      entry?.examples.length,
      `lib/persian missing @example for ${name}`,
    )
    assert.match(uiDocs.docs['persian.md'], new RegExp(`^## ${name}$`, 'm'))
  }
  assert.match(uiDocs.docs['direction.md'], /LocaleProvider/)
  assert.match(ui.rules.join('\n'), /LocaleProvider/)
  assert.doesNotMatch(uiDocs['llms.txt'], /bilingual/i)
  assert.doesNotMatch(uiDocs['llms.txt'], /Persian additions/)
})

test('the examples show Persian digits and rules describe LocaleProvider', () => {
  for (const c of ui.components)
    for (const code of Object.values(c.exampleSections ?? {}))
      // Text between tags, but not dialling codes (+44).
      for (const [, text] of code.matchAll(/>\s*([$\d][\d.,]*K?)\s*</g))
        assert.fail(`${c.name}: "${text}" in Latin digits`)
  assert.match(ui.rules.join('\n'), /Components follow `LocaleProvider`/)
})

test('UI SDK components carry notes about render', () => {
  assert.match(uiComponent('button').notes.join('\n'), /UI SDK.*`render`/)
  assert.ok(
    uiComponent('dialog').notes.some(
      (note) => /render/.test(note) && /asChild/.test(note),
    ),
  )
  assert.ok(uiComponent('select').notes.some((note) => note.includes('items')))
  assert.ok(
    uiComponent('progress').notes.some((note) => note.includes('aria-label')),
  )
  assert.doesNotMatch(uiComponent('table').notes.join('\n'), /UI SDK/)
})

test('every shadcn component has synonyms', () => {
  for (const c of ui.components.filter((entry) => entry.kind === 'shadcn'))
    assert.ok(c.synonyms.length, `${c.name} has no synonyms`)
})

test('form fields are cross-linked between ui and Ravand', () => {
  const fields = Object.fromEntries(ravand.fields.map((f) => [f.name, f]))
  for (const name of [
    'DatePicker',
    'MoneyInput',
    'Input',
    'Select',
    'Combobox',
    'Checkbox',
  ])
    assert.ok(fields[name], `field ${name} missing`)
  assert.equal(fields.DatePicker.uiComponent, 'date-picker')
  assert.equal(fields.DatePicker.uiImport, '@bonyad/ui/date-picker')
  assert.equal(fields.DatePicker.valueType, 'string')
  assert.equal(fields.AsyncCombobox.uiComponent, 'combobox')
  assert.ok(fields.Select.extraProps.includes('options'))
  assert.equal(uiComponent('date-picker').ravandField, 'field.DatePicker')
  assert.equal(uiComponent('money-input').ravandField, 'field.MoneyInput')
  assert.equal(uiComponent('combobox').ravandField, 'field.Combobox')
  assert.match(uiDocs.docs['date-picker.md'], /field\.DatePicker/)
  assert.ok(
    ravandDocs.docs['fields.md'].includes(
      '`field.MoneyInput` | `@bonyad/ui/money-input`',
    ),
  )
})

test('route staticData is extracted from the module augmentation', () => {
  assert.match(ravand.staticData.signature, /interface StaticDataRouteOption/)
  for (const key of ['title?:', 'icon?:', 'permission?:', 'menu?:', 'tab?:'])
    assert.ok(ravand.staticData.signature.includes(key), key)
  assert.equal(ravand.staticData.file, 'src/router/types.ts')
  assert.ok(ravandDocs.docs['staticData.md'])
  assert.ok(ravandDocs.docs['fields.md'])
})

test('exports list the recipes that use them', () => {
  for (const [name, recipe] of [
    ['useTableSearch', 'offset-list'],
    ['useAppTable', 'cursor-list'],
    ['useAppForm', 'form'],
    ['MoneyCell', 'offset-list'],
    ['guard', 'setup'],
  ])
    assert.ok(
      ravandExport(name).usedInRecipes?.includes(recipe),
      `${name} → ${recipe}`,
    )
  assert.match(
    ravandDocs.docs['table.md'],
    /Used in recipes: .*\(recipes\/offset-list\.md\)/,
  )
})

test('rules agree with the code and with each other', () => {
  const read = (path) => readFileSync(join(root, path), 'utf8')
  const texts = {
    'ui rules': ui.rules.join('\n'),
    'ravand rules': RAVAND_RULES.join('\n'),
    'packages/ui/AGENTS.md': read('packages/ui/AGENTS.md'),
    'packages/ravand/AGENTS.md': read('packages/ravand/AGENTS.md'),
  }
  for (const [label, text] of Object.entries(texts)) {
    assert.doesNotMatch(
      text,
      /secondary` \(yellow\)|secondary \(yellow\)/i,
      label,
    )
    assert.doesNotMatch(text, /<Feature><Role>Page\.tsx/, label)
    assert.doesNotMatch(text, /useTableSearch\(Route\)/, label)
  }
  assert.ok(texts['ravand rules'].includes('useTableSearch(route, schema)'))
  assert.ok(
    texts['ravand rules'].includes(
      'modules/<Sub>/Page.tsx` exporting `<Feature><Sub>Page`',
    ),
  )
  assert.ok(
    texts['packages/ravand/AGENTS.md'].includes(
      'modules/<Sub>/Page.tsx` exporting `<Feature><Sub>Page`',
    ),
  )
  assert.ok(
    texts['packages/ravand/AGENTS.md'].includes(
      'useTableSearch(route, schema)',
    ),
  )
  for (const label of ['ui rules', 'packages/ui/AGENTS.md']) {
    assert.match(texts[label], /asChild/, label)
    assert.match(texts[label], /UI SDK/, label)
    assert.doesNotMatch(texts[label], /nativeButton=/, label)
    assert.match(texts[label], /soft neutral/, label)
  }
})

test('object entries read shorthand, spreads and nested values', () => {
  assert.deepEqual(
    objectEntries(' a, b: { c }, ...rest, "d-e": f(1, 2) ').map((e) => e.key),
    ['a', 'b', '...rest', 'd-e'],
  )
})

test('input-otp exports pattern constants and docs import them from @bonyad/ui/input-otp', () => {
  const otp = uiComponent('input-otp')
  for (const name of [
    'REGEXP_ONLY_DIGITS',
    'REGEXP_ONLY_CHARS',
    'REGEXP_ONLY_DIGITS_AND_CHARS',
  ]) {
    assert.ok(otp.valueExports.includes(name), `input-otp misses ${name}`)
  }
  for (const [file, content] of Object.entries(uiDocs.docs)) {
    assert.doesNotMatch(
      content,
      /from ['"]input-otp['"]/,
      `${file} imports directly from transitive input-otp`,
    )
  }
})

test('UI SDK components report their runtime data-slot parts', () => {
  const combobox = uiComponent('combobox')
  for (const slot of [
    'combobox-content',
    'combobox-list',
    'combobox-item',
    'combobox-input',
    'combobox-chips',
  ]) {
    assert.ok(combobox.dataSlots.includes(slot), `combobox misses ${slot}`)
    assert.ok(
      uiDocs.docs['combobox.md'].includes(`\`${slot}\``),
      `combobox.md misses ${slot}`,
    )
  }
  for (const slot of [
    'select-trigger',
    'select-content',
    'select-item',
    'select-group-label',
  ]) {
    assert.ok(uiComponent('select').dataSlots.includes(slot), slot)
  }
  for (const c of ui.components) {
    assert.ok(
      !c.dataSlots.some((slot) => slot.endsWith('-provider')),
      `${c.name} leaked a React Context.Provider as a data-slot`,
    )
  }
})

test('ravand docs put most-used fields first, index sections, and avoid repeating fields in form.md', () => {
  const fieldNames = ravand.fields.map((f) => f.name)
  assert.ok(fieldNames.indexOf('Input') < fieldNames.indexOf('ColorPicker'))
  assert.ok(fieldNames.indexOf('Select') < fieldNames.indexOf('Listbox'))
  assert.ok(fieldNames.indexOf('AsyncCombobox') < fieldNames.indexOf('Rating'))
  for (const name of ['DateInput', 'TimeInput']) {
    assert.equal(
      ravand.fields.find((f) => f.name === name)?.valueType,
      'string',
      `${name} valueType`,
    )
  }
  assert.match(ravandDocs.docs['form.md'], /^Index: .*\[`Form`\]\(#form\)/m)
  assert.match(ravandDocs.docs['form.md'], /`fields\.md`/)
  assert.ok(
    Buffer.byteLength(ravandDocs.docs['form.md']) < 22 * 1024,
    'form.md should stay concise and not repeat fields.md',
  )
  assert.match(ravandDocs.docs['recipes/offset-list.md'], /^Files: /m)
})

test('`pnpm dlx` and `npx` start each MCP server by its package name', () => {
  // With several bins, both run only the one named like the package (without its scope).
  for (const name of ['ui-mcp', 'ravand-mcp']) {
    const file = join(root, 'packages', name, 'package.json')
    const { bin } = JSON.parse(readFileSync(file, 'utf8'))
    assert.equal(bin[name], './dist/index.js')
  }
})

test('the search has names for every component, and a word is in one group only', () => {
  for (const component of ui.components)
    assert.ok(SYNONYMS[component.name]?.length, component.name)
  const seen = new Map()
  for (const line of SAME_WORDS.trim().split('\n'))
    for (const word of line.split(',').map((entry) => entry.trim())) {
      assert.ok(!seen.has(word), `«${word}» is in two groups`)
      seen.set(word, line)
    }
})

test('both MCP servers have the same word search and parameter check', () => {
  for (const file of ['match.ts', 'arguments.ts']) {
    const source = (name) =>
      readFileSync(join(root, `packages/${name}/src/${file}`), 'utf8')
    assert.equal(source('ui-mcp'), source('ravand-mcp'), file)
  }
})

test('the props a component takes from UI SDK are on its page', () => {
  const page = (name) => uiDocs.docs[`${name}.md`]
  assert.match(page('popover'), /^Popover \{ open\?: boolean;.*openOnHover/m)
  assert.match(page('popover'), /^PopoverContent \{ side\?: .*align\?: /m)
  assert.match(page('trigger-menu'), /onSelect\?: \(value: T/)
  assert.match(page('trigger-menu'), /maxVisible\?: number/)
  assert.match(page('trigger-menu'), /Loaded items aren't filtered/)
  assert.match(page('tabs'), /^Tabs \{.*defaultValue\?: string/m)
  assert.match(page('calendar'), /selected\?: Date/)
  for (const { name, parts } of ui.components) {
    // An attribute of every element, or a type cut in the middle, is noise.
    const props = parts.flatMap((part) => part.props)
    assert.ok(
      !props.some((prop) => /^(?:title|role|tabIndex)$/.test(prop.name)),
      name,
    )
    assert.ok(!props.some((prop) => /import\(|\.{3}/.test(prop.type)), name)
    // Only a name of UI SDK's type says nothing.
    assert.doesNotMatch(
      page(name),
      /```ts\n(?:type \w+(?:<[^\n]*>)? = \w+Primitive\.\w+(?:<\w+>)?|const [a-z]\w* = [\w.]+)\n/,
      name,
    )
  }
})

test("the chart page names options TanStack Charts' marks have", () => {
  const types = readUiTypes(root)
  for (const [name, options] of Object.entries(CHART_OPTIONS)) {
    const known = types.options('bonyad/chart.tsx', name)
    for (const option of options.split(' '))
      assert.ok(known.includes(option), `${name}: ${option}`)
    assert.ok(!known.includes('rx'))
  }
  assert.match(uiDocs.docs['chart.md'], /`barY`, `barX` \{.*radius/)
})

test('every form field says what it stores, and where it differs from its component', () => {
  for (const field of ravand.fields) {
    assert.ok(field.valueType, `${field.name} has no value type`)
    if (field.extraProps.includes('options')) {
      assert.match(field.difference, /<\w+(?:Item|Option)>/, field.name)
      const component = uiComponent(field.uiComponent)
      if (component.ravandField === `field.${field.name}`)
        assert.ok(
          uiDocs.docs[`${component.name}.md`].includes(field.difference),
          field.name,
        )
    }
  }
  assert.match(ravandDocs.docs['fields.md'], /field\.TimeInput.*`'HH:mm'`/)
  assert.doesNotMatch(ravandDocs.docs['fields.md'], /`unknown`/)
})

test('a part bound to a table, header, cell or form says so', () => {
  const prefix = (name) => ravandExport(name).context?.prefix
  assert.equal(prefix('MoneyCell'), 'cell')
  assert.equal(prefix('DataTableColumnHeader'), 'header')
  assert.equal(prefix('DataTablePagination'), 'table')
  assert.equal(prefix('SubmitButton'), 'form')
  for (const name of ['Form', 'FormActions', 'RowAction', 'actionsColumn'])
    assert.equal(prefix(name), undefined, name)
  assert.match(
    ravandExport('DataTableColumnHeader').context.usage,
    /no `column` prop/,
  )
})

test('a type a page mentions without exporting it can be looked up', () => {
  const type = (manifest, name) =>
    manifest.types.find((entry) => entry.name === name)
  assert.equal(type(ui, 'UiStrings').importPath, '@bonyad/ui/lib/ui-strings')
  assert.match(type(ravand, 'DateRangeOptions').signature, /maxDays/)
})

test('a line comment does not hide the rest of a one-line signature', () => {
  for (const entry of ravand.modules.flatMap((module) => module.exports))
    assert.doesNotMatch(entry.signature?.split('\n')[0] ?? '', /\/\/ oxlint/)
})

test('generated docs, recipes, knowledge, and agent guides do not mention non-existent useConfirm', () => {
  const sources = [
    ['ravand knowledge', JSON.stringify(ravand)],
    ['ravand llms.txt', ravandDocs['llms.txt']],
    ...Object.entries(ravandDocs.docs).map(([path, text]) => [
      `ravand docs/${path}`,
      text,
    ]),
    ['ui llms.txt', uiDocs['llms.txt']],
    ...Object.entries(uiDocs.docs).map(([path, text]) => [
      `ui docs/${path}`,
      text,
    ]),
    [
      'packages/ravand/AGENTS.md',
      readFileSync(join(root, 'packages/ravand/AGENTS.md'), 'utf8'),
    ],
    [
      'apps/demo/recipes.json',
      readFileSync(join(root, 'apps/demo/recipes.json'), 'utf8'),
    ],
    [
      'apps/sketch/server/agent/instructions.ts',
      readFileSync(
        join(root, 'apps/sketch/server/agent/instructions.ts'),
        'utf8',
      ),
    ],
  ]
  for (const [label, text] of sources) {
    assert.doesNotMatch(
      text,
      /\buseConfirm\b/,
      `${label} mentions non-existent useConfirm (use showConfirm instead)`,
    )
  }
})
