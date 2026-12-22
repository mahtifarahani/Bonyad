// Builds the @bonyad/ui knowledge manifest from the package's own source.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { ravandFields } from './ravand.mjs'
import {
  dataSlots,
  exportEntries,
  exportListNames,
  findDeclaration,
  pascal,
  read,
  resolveImport,
  tvConfigs,
} from './source.mjs'

const STORYBOOK_EXAMPLES = 'apps/storybook/src/examples'
const STORIES = 'apps/storybook/src/stories/bonyad'

/** Words people use for a component that aren't in its name or description (English + Persian). */
const SYNONYMS = {
  button: ['action', 'submit', 'cta', 'دکمه'],
  dialog: ['modal', 'popup', 'دیالوگ', 'مودال'],
  'alert-dialog': [
    'confirm',
    'confirmation',
    'are you sure',
    'delete confirmation',
    'تأیید',
  ],
  drawer: ['bottom sheet', 'mobile dialog'],
  sheet: ['side panel', 'off-canvas'],
  sonner: ['toast', 'notification', 'snackbar', 'اعلان'],
  select: ['dropdown', 'picker', 'choose one', 'انتخاب'],
  'native-select': ['html select', 'simple dropdown'],
  combobox: [
    'autocomplete',
    'searchable select',
    'searchable dropdown',
    'select with search',
    'typeahead',
    'multi select',
    'جستجو',
  ],
  command: ['command palette', 'search list', 'cmdk'],
  table: ['grid', 'data table', 'list', 'جدول'],
  pagination: ['pager', 'pages', 'صفحه‌بندی'],
  tabs: ['tab', 'segmented', 'تب'],
  sidebar: [
    'navigation',
    'menu',
    'nav',
    'side navigation',
    'side menu',
    'panel layout',
    'منو',
  ],
  'bottom-navigation': [
    'bottom nav',
    'bottom bar',
    'mobile nav',
    'mobile navigation',
    'tab bar',
    'mobile menu',
    'dock',
    'floating nav',
    'safe area',
    'ios home indicator',
    'نوار پایین',
    'منوی پایین',
    'ناوبری پایین',
    'منوی موبایل',
    'تب بار',
  ],
  'navigation-menu': ['top nav', 'mega menu'],
  breadcrumb: ['trail', 'path'],
  field: ['form field', 'label', 'error message', 'validation', 'فرم'],
  input: ['text field', 'textbox', 'ورودی'],
  textarea: ['multiline', 'text area', 'description'],
  checkbox: ['tick', 'boolean', 'accept terms'],
  switch: ['toggle on off', 'boolean setting'],
  'radio-group': ['radio', 'single choice'],
  badge: ['chip', 'tag', 'status', 'label', 'وضعیت'],
  skeleton: ['loading placeholder', 'shimmer'],
  spinner: ['loading', 'loader', 'busy'],
  empty: ['empty state', 'no data', 'no results', 'خالی'],
  tooltip: ['hint', 'title'],
  popover: ['floating panel', 'popup'],
  'dropdown-menu': [
    'actions menu',
    'kebab menu',
    'more menu',
    'context actions',
  ],
  calendar: ['gregorian calendar', 'day picker'],
  'jalali-calendar': [
    'persian calendar',
    'shamsi',
    'solar hijri',
    'تقویم',
    'شمسی',
  ],
  'date-picker': [
    'date input',
    'date field',
    'pick a date',
    'jalali date',
    'تاریخ',
  ],
  'date-range-picker': ['date range', 'period', 'from to', 'بازه'],
  'number-input': [
    'numeric',
    'quantity',
    'count',
    'persian digits',
    'عدد',
    'تعداد',
  ],
  'number-stepper': [
    'quantity stepper',
    'plus minus counter',
    'plus minus',
    'counter',
    'quantity',
    'increment decrement',
    'تعداد',
    'شمارنده',
    'کم و زیاد',
  ],
  'money-input': [
    'price',
    'amount',
    'currency',
    'toman',
    'rial',
    'مبلغ',
    'قیمت',
    'تومان',
  ],
  'password-input': ['password', 'secret', 'show password', 'رمز'],
  'file-dropzone': [
    'upload',
    'file input',
    'attachment',
    'drag and drop',
    'فایل',
    'آپلود',
  ],
  'input-otp': ['otp', 'verification code', 'pin', 'کد تأیید'],
  avatar: ['profile picture', 'user image'],
  card: ['panel', 'box', 'container'],
  alert: ['banner', 'callout', 'message', 'error message'],
  accordion: ['collapse', 'faq', 'expandable'],
  item: ['list item', 'row', 'media object'],
  kbd: ['keyboard shortcut', 'key'],
  slider: ['range', 'slide'],
  progress: ['progress bar', 'percent'],
  chart: [
    'graph',
    'tanstack charts',
    'plot',
    'bar',
    'line',
    'area',
    'pie',
    'نمودار',
  ],
  direction: ['rtl', 'ltr', 'right to left'],
  'aspect-ratio': [
    'ratio',
    '16:9',
    'responsive media',
    'image frame',
    'نسبت تصویر',
  ],
  'button-group': [
    'grouped buttons',
    'segmented buttons',
    'split button',
    'toolbar',
    'گروه دکمه',
  ],
  carousel: ['slider', 'slideshow', 'gallery', 'swipe', 'embla', 'اسلایدر'],
  collapsible: [
    'expand',
    'collapse',
    'show more',
    'disclosure',
    'toggle section',
    'بازشو',
  ],
  'context-menu': ['right click menu', 'long press menu', 'منوی راست‌کلیک'],
  'hover-card': [
    'preview card',
    'profile preview',
    'hover preview',
    'کارت شناور',
  ],
  'input-group': [
    'input addon',
    'prefix',
    'suffix',
    'input with icon',
    'input with button',
    'search box',
    'ورودی با آیکن',
  ],
  label: ['form label', 'caption', 'field name', 'برچسب'],
  menubar: ['app menu', 'top menu', 'file edit view menu', 'نوار منو'],
  resizable: ['split pane', 'splitter', 'panels', 'resize', 'تقسیم صفحه'],
  'scroll-area': [
    'scrollbar',
    'scrollable',
    'overflow',
    'custom scroll',
    'اسکرول',
  ],
  separator: ['divider', 'hr', 'rule', 'line', 'جداکننده'],
  'toggle-group': [
    'segmented control',
    'button toggle group',
    'view switcher',
    'single select buttons',
    'گروه تاگل',
  ],
  toggle: ['toggle button', 'pressed', 'on off button', 'bold italic', 'تاگل'],
}

const RULES = [
  'Import one component per subpath: `@bonyad/ui/<name>` (e.g. `@bonyad/ui/button`). There is no root import.',
  'A shadcn example works after one change: `@/components/ui/<name>` → `@bonyad/ui/<name>`. `cn` and `tv` come from `tailwind-variants` (never cva, clsx or `@/lib/utils`).',
  'Icons are Tabler: `import { IconPlus } from "@tabler/icons-react"`, with `data-icon="inline-start"` / `"inline-end"` inside buttons.',
  'The app imports one stylesheet: `@import "@bonyad/ui/styles.css";` — it includes Tailwind and scans the package; do not import tailwindcss again.',
  'The page is `<html lang="fa" dir="rtl">`, and the app is wrapped in `DirectionProvider direction="rtl"` (Ravand\'s `RavandProvider` does it).',
  'Use logical classes (`ms-`, `ps-`, `start-`, `end-`, `text-start`), never `ml-` / `left-` / `text-left`.',
  'Brand colours are only `primary` (electric blue) and `secondary` (a soft neutral surface, for quiet buttons and badges). There are no success/warning tokens: use Badge variants (`default`, `secondary`, `destructive`, `outline`).',
  '`@bonyad/ui` is built on Base UI, not Radix: there is no `asChild`. Compose with the `render` prop (`<DialogTrigger render={<Button variant="outline" />}>`, `<Button render={<Link to="/orders" />}>`), and add `nativeButton={false}` when `render` swaps a button for a non-button element (a link, `a`, `span`).',
  'Numbers, money and dates on screen use `@bonyad/ui/lib/persian` (`formatNumber`, `formatMoney`, `formatDate`); values stay machine-friendly (number, ISO date).',
  'Persian inputs: `DatePicker` / `DateRangePicker` (Jalali, ISO values), `NumberInput` / `MoneyInput` (Persian digits accepted), `PasswordInput`, `FileDropzone`.',
  'Never edit `src/components/ui/*` in the package: it is generated. To change a component for one app, copy it with the shadcn CLI and `@bonyad/ui/configs/components.json`.',
]

function componentFiles(root, dir) {
  const full = join(root, 'packages/ui/src/components', dir)
  return existsSync(full)
    ? readdirSync(full)
        .filter(
          (file) => file.endsWith('.tsx') && !/\.(test|stories)\./.test(file),
        )
        .sort()
    : []
}

function storiesFor(root, name) {
  const file = join(root, STORIES, `${name}.stories.tsx`)
  if (!existsSync(file)) return []
  const text = read(file)
  const title = /title:\s*'([^']+)'/.exec(text)?.[1]
  if (!title) return []
  const prefix = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return [...text.matchAll(/^export const (\w+):/gm)].map(
    ([, story]) =>
      `${prefix}--${story.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`,
  )
}

/** Local type names a declaration refers to (`Omit<NumberInputOptions, …>` → NumberInputOptions). */
const referencedTypes = (source, self) =>
  [
    ...new Set(
      source.match(/\b[A-Z]\w*(?:Options|Value|Props|Item|Config)\b/g) ?? [],
    ),
  ].filter((name) => name !== self)

/**
 * The declaration of a type the file uses, from the file itself or from a relative / `@/` import
 * of another Bonyad file (as `money-input.tsx` imports `NumberInputOptions`).
 */
function typeDeclaration(root, file, text, name) {
  const local = findDeclaration(text, name)
  if (local && (local.kind === 'type' || local.kind === 'interface'))
    return local
  const imported = new RegExp(
    `import\\s+(?:type\\s+)?\\{[^}]*\\b${name}\\b[^}]*\\}\\s+from\\s+['"]([^'"]+)['"]`,
  ).exec(text)
  if (!imported) return undefined
  const specifier = imported[1]
  const target = specifier.startsWith('@/')
    ? resolveImport(
        join(root, 'packages/ui/src/x.ts'),
        `./${specifier.slice(2)}`,
      )
    : specifier.startsWith('.')
      ? resolveImport(file, specifier)
      : undefined
  if (!target) return undefined
  const found = findDeclaration(read(target), name)
  return found && (found.kind === 'type' || found.kind === 'interface')
    ? found
    : undefined
}

/** Main export of an addition (`date-picker.tsx` → `DatePicker`) with its TSDoc and props type. */
function additionDetails(root, file, text, name, entries) {
  const main = pascal(name)
  const component = findDeclaration(text, main)
  const props = findDeclaration(text, `${main}Props`)
  // The props type, followed by the option types it is built from, so `onValueChange` & co. show.
  let propsSource = props?.source
  if (propsSource) {
    for (const used of referencedTypes(propsSource, `${main}Props`)) {
      const declaration = typeDeclaration(root, file, text, used)
      if (declaration) propsSource += `\n\n${declaration.source}`
    }
  }
  const additionalExports = entries
    .filter((entry) => entry.name !== main && entry.name !== `${main}Props`)
    .map((entry) => {
      const declaration = findDeclaration(text, entry.name)
      return {
        name: entry.name,
        kind: declaration?.kind ?? (entry.isType ? 'type' : 'value'),
        isType: entry.isType,
        signature: declaration?.source,
        description: declaration?.jsdoc?.description ?? '',
      }
    })
    // Types already shown under the props are not repeated.
    .filter(
      (entry) =>
        !(entry.isType && propsSource?.includes(entry.signature ?? '\0')),
    )
  return {
    description: component?.jsdoc?.description ?? '',
    examples: component?.jsdoc?.examples ?? [],
    props: propsSource,
    additionalExports,
  }
}

// ---------------------------------------------------------------- shadcn examples

const MAX_COMPACT_LINES = 35
// A page whose shortest example is longer than this links to `<name>.examples.md` instead.
const MAX_FALLBACK_LINES = 120
const MAX_HELPER_LINES = 12

/** Top-level chunks of an example file: imports, then each declaration, split at column 0. */
function topLevelChunks(text) {
  const lines = text.replace(/^["']use client["'];?\n+/, '').split('\n')
  const chunks = []
  let current
  for (const line of lines) {
    if (
      /^(?:import|export|function|const|let|type|interface|async)\b/.test(line)
    ) {
      current = { lines: [line] }
      chunks.push(current)
    } else if (current) current.lines.push(line)
  }
  return chunks.map((chunk) => {
    const code = chunk.lines.join('\n').trimEnd()
    const name =
      /^(?:export\s+default\s+)?(?:async\s+)?(?:function|const|let|type|interface)\s+(\w+)/.exec(
        code,
      )?.[1]
    return { code, name }
  })
}

/** `<Example title="…">…</Example>` → a fragment: the wrapper is a Storybook layout helper. */
const unwrapExample = (code) =>
  code
    .replace(/<Example\b(?:[^>"']|"[^"]*"|'[^']*'|\{[^}]*\})*>/g, '<>')
    .replace(/<\/Example>/g, '</>')

const uses = (code, name) => new RegExp(`\\b${name}\\b`).test(code)

/** The import statements a piece of code needs, cut to the names it uses. */
function importsFor(imports, code) {
  return imports
    .map(({ from, names, typeOnly }) => {
      const used = names.filter((name) =>
        uses(code, name.split(/\s+as\s+/).pop()),
      )
      if (!used.length) return undefined
      return `import ${typeOnly ? 'type ' : ''}{ ${used.join(', ')} } from '${from}'`
    })
    .filter(Boolean)
}

/** A long data constant (a 400-item list) cut to a stub in the compact example. */
const shortHelper = (code) => {
  const lines = code.split('\n')
  if (lines.length <= MAX_HELPER_LINES) return code
  return [...lines.slice(0, MAX_HELPER_LINES - 2), '  // …', lines.at(-1)].join(
    '\n',
  )
}

/**
 * Parses `apps/storybook/src/examples/<name>-example.tsx`: drops the Storybook wrappers
 * (`Example`, `ExampleWrapper`, `./example`), then returns each named section
 * (`exampleSections`, by the `<Example title>`), the shared data they use, and `compactExample`:
 * the first section short enough to read at a glance, with its imports and data.
 */
export function parseShadcnExample(text) {
  const chunks = topLevelChunks(text)
  const imports = chunks
    .filter((chunk) => chunk.code.startsWith('import'))
    .map((chunk) => {
      const match =
        /^import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["']/.exec(
          chunk.code,
        )
      return match
        ? {
            typeOnly: Boolean(match[1]),
            from: match[3],
            names: match[2]
              .split(',')
              .map((part) => part.trim())
              .filter(Boolean),
          }
        : undefined
    })
    .filter((entry) => entry && entry.from !== './example')
  const exampleless = !chunks.some(
    (chunk) =>
      !chunk.code.startsWith('export default') && /<Example\b/.test(chunk.code),
  )
  // Most files are sections inside `ExampleWrapper`; a few (sidebar) are one whole-page example.
  const declarations = chunks
    .filter(
      (chunk) =>
        !chunk.code.startsWith('import') &&
        (exampleless || !chunk.code.startsWith('export default')),
    )
    .map((chunk) =>
      chunk.code.startsWith('export default')
        ? {
            ...chunk,
            isDefault: true,
            code: chunk.code
              .replace(/^export default /, '')
              .replace(/<ExampleWrapper\b[^>]*>/g, '<Example>')
              .replace(/<\/ExampleWrapper>/g, '</Example>'),
          }
        : chunk,
    )
  const sections = []
  const helpers = []
  for (const chunk of declarations) {
    if (chunk.isDefault || /<Example\b/.test(chunk.code)) {
      const title =
        /<Example\b[^>]*\btitle=["']([^"']+)["']/.exec(chunk.code)?.[1] ??
        chunk.name
      sections.push({
        title,
        name: chunk.name,
        code: unwrapExample(chunk.code),
      })
    } else helpers.push(chunk)
  }
  const helpersFor = (code, seen = new Set()) => {
    const found = []
    for (const helper of helpers) {
      if (!helper.name || seen.has(helper.name) || !uses(code, helper.name))
        continue
      seen.add(helper.name)
      found.push(...helpersFor(helper.code, seen), helper)
    }
    return found
  }
  const exampleSections = {}
  for (const section of sections) {
    let key = section.title
    if (exampleSections[key] !== undefined)
      key = `${section.title} (${section.name})`
    exampleSections[key] = section.code
  }
  const assemble = (section, short) => {
    const used = helpersFor(section.code)
    const body = [
      ...used.map((helper) => (short ? shortHelper(helper.code) : helper.code)),
      section.code,
    ].join('\n\n')
    return [importsFor(imports, body).join('\n'), body]
      .filter(Boolean)
      .join('\n\n')
  }
  const candidates = sections.map((section) => ({
    section,
    code: assemble(section, true),
  }))
  const lineCount = (candidate) => candidate.code.split('\n').length
  const shortest = candidates.toSorted((a, b) => lineCount(a) - lineCount(b))[0]
  const primary =
    candidates.find((candidate) => lineCount(candidate) <= MAX_COMPACT_LINES) ??
    (shortest && lineCount(shortest) <= MAX_FALLBACK_LINES
      ? shortest
      : undefined)
  return {
    exampleNames: Object.keys(exampleSections),
    exampleSections,
    exampleImports: importsFor(imports, sections.map((s) => s.code).join('\n')),
    exampleHelpers: helpers
      .filter((helper) => helper.name)
      .map((helper) => helper.code),
    compactExample: primary?.code,
  }
}

/** One line of a shadcn example that uses `pattern`, as a short usage hint. */
const sampleLine = (example, pattern) =>
  example
    ?.split('\n')
    .map((line) => line.trim())
    .find((line) => pattern.test(line) && line.length <= 110)

/**
 * Notes for components built on Base UI (`@base-ui/react`): how its API differs from the Radix
 * shadcn examples people (and models) remember.
 */
function baseUiNotes(name, text, exports, example) {
  const primitive = [
    ...text.matchAll(/from\s+["']@base-ui\/react\/([\w-]+)["']/g),
  ].map((match) => match[1])
  if (!primitive.length || primitive.every((p) => /^direction/.test(p)))
    return []
  const notes = []
  const parts = exports.filter((e) => /^[A-Z]/.test(e)).join('|')
  // A line of this component's own example that uses `render` on one of its parts.
  const renderLine = sampleLine(
    example,
    new RegExp(`<(?:${parts})\\b[^>]*\\brender=\\{<`),
  )
  notes.push(
    `Built on Base UI (${primitive.map((p) => `\`@base-ui/react/${p}\``).join(', ')}), not Radix: there is no \`asChild\`. Compose with the \`render\` prop${renderLine ? `, e.g. \`${renderLine}\`` : ' (`render={<Link to="…" />}`)'}.`,
  )
  if (
    exports.some((e) => /Trigger$/.test(e)) ||
    primitive.some((p) => /^(button|toggle)$/.test(p))
  )
    notes.push(
      '`render` that swaps the `<button>` for a non-button element (a router `Link`, `a`, `span`) also needs `nativeButton={false}`.',
    )
  const main = pascal(name)
  if (example && new RegExp(`<${main}\\b[^>]*\\bitems=`).test(example)) {
    const itemsLine = sampleLine(
      example,
      new RegExp(`<${main}\\b[^>]*\\bitems=`),
    )
    notes.push(
      name === 'combobox'
        ? `Pass the options as \`items\` on the root (${itemsLine ? `\`${itemsLine}\`` : '`<Combobox items={frameworks}>`'}): Base UI filters them and renders each through \`ComboboxList\`'s child function.`
        : `Pass \`items\` (\`{ label, value }[]\` or a value → label record) on the root (${itemsLine ? `\`${itemsLine}\`` : `\`<${main} items={items}>\``}) so \`${main}Value\` shows the selected item's label instead of its raw value.`,
    )
  }
  if (primitive.some((p) => /^(progress|meter)$/.test(p)))
    notes.push(
      `Without a visible \`${main}Label\`, give \`${main}\` an \`aria-label\`: a bar with no name fails accessibility checks.`,
    )
  if (primitive.includes('slider'))
    notes.push(
      'Give `Slider` an accessible name: `aria-label` or `aria-labelledby` for a single name, or `getAriaLabel={(i) => (i === 0 ? "Minimum" : "Maximum")}` to name each thumb of a range slider.',
    )
  return notes
}

/** `{ [uiComponent]: 'field.<Name>' }` from Ravand's form fields (an exact name wins). */
function ravandFieldLinks(root) {
  const links = {}
  if (!existsSync(join(root, 'packages/ravand/src/form/fields'))) return links
  for (const field of ravandFields(root)) {
    if (!field.uiComponent) continue
    const exact =
      pascal(field.uiComponent).toLowerCase() === field.name.toLowerCase()
    if (!links[field.uiComponent] || exact)
      links[field.uiComponent] = `field.${field.name}`
  }
  return links
}

function persianLib(root) {
  const text = read(join(root, 'packages/ui/src/lib/persian.ts'))
  return exportListNames(text).map((name) => {
    const declaration = findDeclaration(text, name)
    return {
      name,
      signature: declaration?.source,
      description: declaration?.jsdoc?.description ?? '',
      examples: declaration?.jsdoc?.examples ?? [],
    }
  })
}

function themeTokens(root) {
  const css = read(join(root, 'packages/ui/src/styles/theme.css'))
  const block = (selector) => {
    const start = css.indexOf(`${selector} {`)
    if (start === -1) return {}
    const body = css.slice(start, css.indexOf('}', start))
    return Object.fromEntries(
      [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, n, v]) => [
        n,
        v.trim(),
      ]),
    )
  }
  return {
    light: { ...block(':root'), ...block(':root:not(.dark)') },
    dark: block('.dark'),
    source: css,
  }
}

export function buildUiManifest(root) {
  const pkg = JSON.parse(read(join(root, 'packages/ui/package.json')))
  const lock = JSON.parse(read(join(root, 'packages/ui/shadcn.lock.json')))
  const described = JSON.parse(
    read(join(root, 'tooling/knowledge/shadcn-components.json')),
  ).components

  const fieldLinks = ravandFieldLinks(root)
  const imports = (entries) => ({
    valueExports: entries.filter((e) => !e.isType).map((e) => e.name),
    typeExports: entries.filter((e) => e.isType).map((e) => e.name),
  })

  const components = []
  for (const file of componentFiles(root, 'ui')) {
    const name = file.replace(/\.tsx$/, '')
    const text = read(join(root, 'packages/ui/src/components/ui', file))
    const exampleFile = join(root, STORYBOOK_EXAMPLES, `${name}-example.tsx`)
    const rawExample = existsSync(exampleFile) ? read(exampleFile) : undefined
    const parsed = rawExample ? parseShadcnExample(rawExample) : undefined
    const entries = exportEntries(text)
    const exports = exportListNames(text)
    components.push({
      name,
      kind: 'shadcn',
      title: described[name]?.title ?? pascal(name),
      category: described[name]?.category ?? 'Misc',
      description: described[name]?.description ?? '',
      importPath: `${pkg.name}/${name}`,
      exports,
      ...imports(entries),
      variants: tvConfigs(text),
      dataSlots: dataSlots(text),
      synonyms: SYNONYMS[name] ?? [],
      shadcnDocs: `https://ui.shadcn.com/docs/components/base/${name}`,
      story: lock.noExample?.includes(name)
        ? undefined
        : `ui-${name}--all-states`,
      baseUiNotes: baseUiNotes(name, text, exports, rawExample),
      ravandField: fieldLinks[name],
      ...(parsed && {
        exampleNames: parsed.exampleNames,
        exampleSections: parsed.exampleSections,
        exampleImports: parsed.exampleImports,
        exampleHelpers: parsed.exampleHelpers,
        compactExample: parsed.compactExample,
      }),
    })
  }
  for (const file of componentFiles(root, 'bonyad')) {
    const name = file.replace(/\.tsx$/, '')
    const path = join(root, 'packages/ui/src/components/bonyad', file)
    const text = read(path)
    const entries = exportEntries(text)
    const details = additionDetails(root, path, text, name, entries)
    const exports = exportListNames(text)
    components.push({
      name,
      kind: 'addition',
      title: pascal(name).replace(/([a-z])([A-Z])/g, '$1 $2'),
      category: 'Persian additions',
      description: details.description,
      importPath: `${pkg.name}/${name}`,
      exports,
      ...imports(entries),
      variants: tvConfigs(text),
      dataSlots: dataSlots(text),
      synonyms: SYNONYMS[name] ?? [],
      props: details.props,
      additionalExports: details.additionalExports,
      examples: details.examples,
      compactExample: details.examples[0]?.replace(/^```\w*\n?|```$/g, ''),
      baseUiNotes: baseUiNotes(name, text, exports, details.examples[0]),
      ravandField: fieldLinks[name],
      stories: storiesFor(
        root,
        { 'money-input': 'number-input', 'date-range-picker': 'date-picker' }[
          name
        ] ?? name,
      ),
      source: text,
    })
  }

  return {
    package: pkg.name,
    version: pkg.version,
    shadcn: {
      version: lock.shadcn,
      style: 'base-vega',
      iconLibrary: 'tabler',
      rtl: true,
    },
    rules: RULES,
    components,
    persian: persianLib(root),
    theme: themeTokens(root),
    readme: read(join(root, 'packages/ui/README.md')),
  }
}
