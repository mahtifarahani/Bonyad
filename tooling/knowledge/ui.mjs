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
  reExports,
  read,
  resolveImport,
  tvConfigs,
} from './source.mjs'
import { readUiTypes } from './types.mjs'
import { SAME_WORDS, STOP_WORDS, SYNONYMS } from './words.mjs'

const STORYBOOK_EXAMPLES = 'apps/storybook/src/examples'
const STORIES = 'apps/storybook/src/stories/bonyad'

const RULES = [
  'Import one component per subpath (`@bonyad/ui/<name>`); no root import. Swap `@/components/ui/<name>` → `@bonyad/ui/<name>` in shadcn examples. Use `cn` and `tv` from `tailwind-variants` (never cva, clsx or `@/lib/utils`).',
  'Icons: `@tabler/icons-react`, with `data-icon="inline-start"` / `"inline-end"` inside buttons.',
  'Stylesheet: one `.css` file with `@import "@bonyad/ui/styles.css";`, imported by the app entry. Never import `tailwindcss` again.',
  'Language and direction are separate: `<html lang="…" dir="rtl|ltr">`, `<DirectionProvider direction="rtl|ltr">` (layout/arrows), and `<LocaleProvider locale="fa-IR">` (texts, digits, calendar, currency; default `en-US`, LTR; other languages pass `strings`). In Ravand, `<RavandProvider locale="…">` mounts both.',
  'Logical classes only (`ms-`, `ps-`, `start-`, `end-`, `text-start`), never `ml-`/`left-`/`text-left`.',
  'Colours: `primary` (electric blue) and `secondary` (a soft neutral surface). Statuses (`success`, `warning`, `info`, `destructive`) are by meaning only, via `color` apart from `variant` on `Button`, `Badge`, `Alert` (`<Badge variant="secondary" color="success">`), always paired with text or an icon. Hex values: `theme.md`.',
  'UI SDK (`@ui-sdk/react`), not Radix or Base UI: compose with `render` (`<DialogTrigger render={<Button variant="outline" />}>`), never `asChild` or `nativeButton`. Pass `items` on `<Select items={items}>` so `SelectValue` shows labels instead of raw values.',
  'Components follow `LocaleProvider` for texts, digits, calendar and currency (toman only in Persian; else `currency` or `unit`). Format with `useLocale()` (`@bonyad/ui/locale`), `createFormatters` (`@bonyad/ui/lib/locale`), or `@bonyad/ui/lib/persian` (`numberToWords`, `parseJalaliDate`). Values stay machine-friendly.',
  'Examples use Persian sample copy; write text in the app language. Never edit `node_modules/@bonyad/ui`; copy with the shadcn CLI and `@bonyad/ui/configs/components.json`.',
]

/** What a panel's charts need of TanStack Charts' options; a test checks each name against its types. */
export const CHART_OPTIONS = {
  barY: 'x y color z layout radius maxThickness inset fill fillOpacity key',
  barX: 'x y color z layout radius maxThickness inset fill fillOpacity key',
  lineY: 'x y color z curve stroke strokeWidth strokeDasharray points key',
  areaY: 'x y color z layout curve fill fillOpacity key',
  dot: 'x y color z r fill fillOpacity stroke key',
  cell: 'x y color radius inset fill key',
  radialArc: 'color innerRadius outerRadius cornerRadius padAngle fill key',
  radialText: 'text angle radius fill fontSize fontWeight anchor baseline',
  pie: 'value gapAngle startAngle endAngle orderBy order',
  polar: 'marks scales inset radiusRatio startAngle endAngle guides',
  group: 'padding scale',
  stack: 'order offset reverse',
  defineChart:
    'marks scales color tooltip focus margin guides gradients keyboard',
}

const CHART_FUNCTIONS = [
  'Each mark is `mark(rows, options)`; `x`, `y`, `color`, `z` and `key` take a field name or `(row) => value`.',
  '',
  ...[
    ...Map.groupBy(Object.entries(CHART_OPTIONS), ([, options]) => options),
  ].map(
    ([options, marks]) =>
      `- ${marks.map(([name]) => `\`${name}\``).join(', ')} { ${options.replaceAll(' ', ', ')} }`,
  ),
  '',
  'Already done, or not:',
  '',
  '- Corners are square, and there is no `rx`. `radius: { end: 4 }` rounds a bar at its value end (in a stack, only the outer one), `radius: 4` all four.',
  '- Series take `--chart-1..5` in order; others: `color: { domain, range }` in `defineChart`. A line is 2.25 px, an area 20% opaque.',
  '- Bars and areas on one `x` stack; `layout: group({ padding: 0.16 })` puts bars side by side. The gap between bars is the scale’s: `scaleBand().padding(0.25)`.',
  '- An axis is `scales: { y: { scale: scaleLinear, nice, grid, axis } }`: `grid: true` draws lines, `axis: { line: false, ticks: { size: 0, format } }` is the quiet look, `axis: false` hides it. A donut has `scales: { x: null, y: null }`.',
  '- To fix a domain (such as starting a `lineY` axis at `0`), pass a scale instance (`scale: scaleLinear().domain([0, max])`), not a factory arrow `() => ...` (a factory re-infers the domain from the data).',
  "- No tooltip until `tooltip` is in `defineChart` (`focus: 'group-x'` for every series of an `x`). The legend is `ChartLegend`.",
].join('\n')

/** The ones of DayPicker's sixty props a page needs. */
const calendarProps = (
  name,
) => `// react-day-picker's DayPicker props. Values are Date objects; DatePicker works with ISO strings.
type ${name} = {
  mode?: 'single' | 'multiple' | 'range'
  selected?: Date | Date[] | { from: Date; to?: Date } // by mode
  onSelect?: (selected, triggerDate: Date, modifiers, event) => void
  required?: boolean // a chosen day can't be cleared
  disabled?: Matcher | Matcher[] // a Date, { before }, { after }, { from, to }, { dayOfWeek: [5] }, or (date) => boolean
  hidden?: Matcher | Matcher[]
  modifiers?: Record<string, Matcher | Matcher[]> // your own marks, styled with modifiersClassNames
  month?: Date
  defaultMonth?: Date
  onMonthChange?: (month: Date) => void
  startMonth?: Date
  endMonth?: Date
  numberOfMonths?: number
  captionLayout?: 'label' | 'dropdown' | 'dropdown-months' | 'dropdown-years'
  showOutsideDays?: boolean // default true
  showWeekNumber?: boolean
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  footer?: React.ReactNode
  locale?: Partial<Locale> // month and day names, from 'react-day-picker/locale'
  buttonVariant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link' // default 'ghost'
}`

/**
 * What a generated shadcn file can't say about itself (it has no TSDoc and no official example):
 * description, props, notes and example, shown on the component's page.
 */
const HAND_WRITTEN = {
  calendar: {
    props: calendarProps('CalendarProps'),
    ownParts: ['Calendar'],
  },
  'jalali-calendar': {
    props: calendarProps('JalaliCalendarProps'),
    ownParts: ['JalaliCalendar'],
  },
  chart: {
    functions: CHART_FUNCTIONS,
    // `Chart` and `ChartContainer` use them; an app hardly ever does.
    inner: ['ChartStyle', 'chartTheme', 'useChart'],
  },
  command: {
    props: `type CommandDialogProps = React.ComponentProps<typeof Dialog> & {
  /** Read by screen readers, not shown (default 'Command Palette', or «پالت دستورها» in fa-IR; follows LocaleProvider). */
  title?: string
  /** Read by screen readers, not shown. It has a default too. */
  description?: string
  showCloseButton?: boolean // default false
  className?: string // goes to DialogContent
}`,
    notes: [
      '`CommandDialog` is only the dialog: put a `Command` inside it, and give it a `title` that says what is searched.',
    ],
  },
  sheet: {
    props: `type SheetContentProps = SheetPrimitive.Popup.Props & {
  /** Physical sides. Default: the inline end, 'left' in RTL and 'right' in LTR. */
  side?: 'top' | 'right' | 'bottom' | 'left'
  showCloseButton?: boolean // default true
}`,
    notes: [
      "`side` has no `start` / `end`: leave it out for the inline end. For the inline start (a menu) use `side={useDirection() === 'rtl' ? 'right' : 'left'}`, from `@bonyad/ui/direction`.",
    ],
  },
  'toggle-group': {
    props: `type ToggleGroupProps = ToggleGroupPrimitive.Props & {
  value?: string[] // always an array, also for one choice
  defaultValue?: string[]
  onValueChange?: (value: string[], details) => void
  multiple?: boolean // default false: at most one is pressed
  disabled?: boolean
  variant?: 'default' | 'outline'
  size?: 'default' | 'sm' | 'lg'
  spacing?: number // default 2; 0 joins the items
  orientation?: 'horizontal' | 'vertical' // default 'horizontal'
}`,
    notes: [
      'The value is an array, also without `multiple`: `[]` or one item. Pressing the pressed item empties it, so ignore `[]` when one must stay chosen.',
    ],
    example: `import * as React from 'react'
import { ToggleGroup, ToggleGroupItem } from '@bonyad/ui/toggle-group'

function ViewSwitcher() {
  const [view, setView] = React.useState('list')
  return (
    <ToggleGroup
      aria-label="نمایش"
      variant="outline"
      value={[view]}
      onValueChange={([next]) => next && setView(next)}
    >
      <ToggleGroupItem value="list">فهرست</ToggleGroupItem>
      <ToggleGroupItem value="grid">شبکه</ToggleGroupItem>
    </ToggleGroup>
  )
}`,
  },
  card: {
    notes: [
      '`Card` has the vertical padding and the gap between its parts, and the parts have only the side padding. So no `p-*` / `py-*` on `CardContent`: it doubles the space. For a tighter card use `size="sm"`.',
      'In a form, put `<form>` around `Card`. Inside it, the form hides the parts from the gap: then give it `className="flex flex-col gap-(--card-spacing)"`.',
      'A title with an icon: put the icon inside `CardTitle`, and mute only the icon: `<CardTitle className="flex items-center gap-2"><IconPackage className="size-4 text-muted-foreground" />سفارش‌ها</CardTitle>`. `CardTitle` takes the colour around it (so it works on `bg-primary`): inside a `text-muted-foreground` wrapper the title turns grey.',
      "`CardTitle` is a `<div>`. Where it names a page or a section, make it a heading: `<CardTitle render={<h2>Title</h2>} />` (putting the text inside `<h2>` keeps Biome/ESLint heading-content rules green). Right under the page's title it is an `<h2>`; an `<h3>` only inside a section that has its own `<h2>`.",
    ],
  },
  item: {
    notes: [
      'Inside `CardContent`, default (borderless) `Item`s automatically outdent their padding so icons and text align flush with `CardTitle` and rows stay compact; `variant="outline"` and `variant="muted"` keep their box edges aligned with `CardTitle`.',
    ],
  },
  alert: {
    example: `import { IconAlertTriangle } from '@tabler/icons-react'
import { Alert, AlertDescription, AlertTitle } from '@bonyad/ui/alert'

export function UnsavedChangesAlert() {
  return (
    <Alert color="warning">
      <IconAlertTriangle aria-hidden />
      <AlertTitle>هشدار</AlertTitle>
      <AlertDescription>تغییرات بدون ذخیره از دست می‌روند.</AlertDescription>
    </Alert>
  )
}`,
    notes: [
      'Use `color` for semantic status (`<Alert color="warning">`, `info`, `success`, `destructive`) rather than hand-written `tone-*` / `bg-tone-soft/*` classes — `Alert` applies the border, tinted surface and text tokens itself.',
      'Put a Tabler icon (e.g. `<IconAlertTriangle />`) as a direct child of `<Alert>` so the 2-column grid places the icon at the inline start and aligns `AlertTitle` and `AlertDescription` in column 2; without an icon, text starts flush at the leading edge. Example: `<Alert color="warning"><IconAlertTriangle /><AlertTitle>هشدار</AlertTitle><AlertDescription>تغییرات بدون ذخیره از دست می‌روند.</AlertDescription></Alert>`.',
    ],
  },
  badge: {
    notes: [
      'A status: `<Badge variant="secondary" color="success">` (soft). `success` paid, active; `warning` waiting; `info` in transit; `destructive` failed; `secondary` no meaning.',
      'A count (menu, tab or notification counter): `<Badge shape="count" variant="secondary">۳</Badge>` — a 24×24 circle for one digit (Latin or Persian) and a pill for two or more, with `tabular-nums`.',
      '`secondary` with a colour, and `destructive`, are transparent tints. On a picture or a colour use `default` or `secondary`, or put a solid background behind it: `<span className="inline-flex rounded-full bg-card"><Badge variant="destructive">…</Badge></span>`.',
    ],
  },
  table: {
    notes: [
      'Cells and heads are `whitespace-nowrap`, and a table wider than its place scrolls sideways. A cell with a sentence needs `className="whitespace-normal"`, with a width such as `min-w-60`.',
    ],
  },
  sonner: {
    notes: [
      'Use semantic helpers (`toast.success`, `toast.info`, `toast.warning`, `toast.error`) for status styling and icons; mount `<Toaster />` once at the app root (already mounted by `RavandProvider`).',
    ],
  },
}

/** The example a component's page shows, where the first short one misses its main parts. */
const MAIN_EXAMPLE = {
  accordion: 'AccordionBasic',
  card: 'CardDefault',
  dialog: 'DialogWithForm',
  progress: 'ProgressWithLabel',
  tabs: 'TabsWithContent',
}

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
    return { ...local, file, text }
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
  const targetText = read(target)
  const found = findDeclaration(targetText, name)
  return found && (found.kind === 'type' || found.kind === 'interface')
    ? { ...found, file: target, text: targetText }
    : undefined
}

/** An export that is only another name for UI SDK's. */
const POINTS_AT_UI_SDK =
  /^(?:export )?(?:const [a-z]\w* = [\w.]+|type \w+ = \w+Primitive\.\w+);?$/

/**
 * The props of a component's parts that its page does not show already, from the type checker:
 * parts with the same ones share a line, and `tv` variants have a section of their own.
 */
function resolvedParts(types, file, variants, shown = '', written = []) {
  const known = new Set(
    variants.flatMap((config) => Object.keys(config.variants)),
  )
  const isShown = (name) => new RegExp(`^ +${name}\\??:`, 'm').test(shown)
  const lines = new Map()
  const lists = new Map()
  for (const part of types.parts(file)) {
    if (written.includes(part.name)) continue
    const props = part.props.filter(
      ({ name }) => !known.has(name) && !isShown(name),
    )
    const rare = part.rare.filter((name) => !isShown(name))
    for (const list of part.lists) lists.set(list.name, list)
    if (!props.length && !rare.length) continue
    const key = JSON.stringify([props, rare])
    const same = lines.get(key)
    if (same) same.names.push(part.name)
    else lines.set(key, { names: [part.name], props, rare })
  }
  return { parts: [...lines.values()], lists: [...lists.values()] }
}

/** Main export of an addition (`date-picker.tsx` → `DatePicker`, `locale.tsx` → `LocaleProvider`) with its TSDoc and props type. */
function additionDetails(root, file, text, name, entries) {
  const guessed = pascal(name)
  const main = findDeclaration(text, guessed)
    ? guessed
    : (entries.find((e) => !e.isType && /^[A-Z]/.test(e.name))?.name ?? guessed)
  const component = findDeclaration(text, main)
  const props = findDeclaration(text, `${main}Props`)
  // The props type, followed by the option types it is built from, so `onValueChange` & co. show.
  let propsSource = props?.source
  if (propsSource) {
    const seen = new Set([`${main}Props`])
    const queue = [{ source: propsSource, name: `${main}Props`, file, text }]
    for (const from of queue)
      for (const used of referencedTypes(from.source, from.name)) {
        if (seen.has(used)) continue
        seen.add(used)
        const declaration = typeDeclaration(root, from.file, from.text, used)
        if (!declaration) continue
        propsSource += `\n\n${declaration.source}`
        queue.push({ ...declaration, name: used })
      }
  }
  const additionalExports = entries
    .filter((entry) => entry.name !== main && entry.name !== `${main}Props`)
    .map((entry) => {
      const declaration = findDeclaration(text, entry.name)
      let signature = declaration?.source
      if (signature && !entry.isType) {
        const seen = new Set([entry.name])
        const queue = referencedTypes(signature, entry.name)
        while (queue.length) {
          const used = queue.shift()
          if (seen.has(used)) continue
          seen.add(used)
          const referenced = typeDeclaration(root, file, text, used)
          if (referenced) {
            signature += `\n\n${referenced.source}`
            // Also resolve types the referenced declaration builds on (e.g. LocaleContextValue → Formatters).
            for (const nested of referencedTypes(referenced.source, used))
              queue.push(nested)
            for (const match of referenced.source.matchAll(/\b(Formatters)\b/g))
              queue.push(match[1])
          }
        }
      }
      return {
        name: entry.name,
        kind: declaration?.kind ?? (entry.isType ? 'type' : 'value'),
        isType: entry.isType,
        signature,
        description: declaration?.jsdoc?.description ?? '',
        examples: declaration?.jsdoc?.examples ?? [],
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

/**
 * An official example without what only shadcn's own site can use: the `style-<name>:` classes of
 * its style switcher, Next.js's Image and Link, remote photos, and Radix's word "asChild".
 */
export function cleanShadcnExample(text) {
  let out = text
    .replace(/ ?[^\s"'`]*\bstyle-[a-z]+:(?:\[[^\]]*\]|[^\s"'`[])+/g, '')
    .replace(/(className=")\s+/g, '$1')
    .replace(/\s+className=""/g, '')
    // An icon the registry swapped in: `<IconPlus\n            />`.
    .replace(/<(Icon\w+)\s+\/>/g, '<$1 />')
    .replace(/\btitle="([^"]*)\basChild"/g, 'title="$1پیوند با render"')
    .replace(/https:\/\/images\.unsplash\.com\/[^"'\s]*/g, '/images/photo.jpg')
    .replace(/https:\/\/github\.com\/([\w-]+)\.png/g, '/avatars/$1.png')
    .replace(/https:\/\/avatar\.vercel\.sh\/([\w-]+)/g, '/images/$1.png')
    .replace(/\s+title="Photo by [^"]*"/g, '')
    .replace(/alt="Photo by [^"]*"/g, 'alt="عکس"')
    // A bar with no children has no ProgressLabel, so it needs a name.
    .replace(
      /<Progress (?![^>]*aria-label)([^>]*\/>)/g,
      '<Progress aria-label="پیشرفت" $1',
    )
  for (const [from, name, tag] of [
    ['next/image', 'Image', 'img'],
    ['next/link', 'Link', 'a'],
  ]) {
    const statement = new RegExp(
      `^import ${name} from ["']${from}["'];?\\n`,
      'm',
    )
    if (!statement.test(out)) continue
    out = out
      .replace(statement, '')
      .replace(new RegExp(`<(/?)${name}\\b`, 'g'), `<$1${tag}`)
      // `fill` is next/image's.
      .replace(/(<img\b[^>]*?)\s+fill(?=\s)/g, '$1')
  }
  return out
}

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

/**
 * `<Example title="…">…</Example>` → its content (a fragment when that is more than one element):
 * the wrapper is a Storybook layout helper.
 */
const unwrapExample = (code) =>
  code
    .replace(/<Example\b(?:[^>"']|"[^"]*"|'[^']*'|\{[^}]*\})*>/g, '<>')
    .replace(/<\/Example>/g, '</>')
    .replace(/^( *)<>\n([\s\S]*?)\n\1<\/>$/gm, (fragment, indent, body) => {
      const lines = body.split('\n')
      // The lines at the child level: one element has only its own opening and closing ones.
      const roots = lines.filter((line) =>
        new RegExp(`^${indent}  \\S`).test(line),
      )
      const single =
        /^\s*<\w/.test(roots[0]) &&
        roots
          .slice(1)
          .every((line, i, rest) =>
            i === rest.length - 1
              ? /^\s*(?:<\/[\w.]+>|\/>)$/.test(line)
              : /^\s*>$/.test(line),
          )
      return single
        ? lines.map((line) => line.replace(/^ {2}/, '')).join('\n')
        : fragment
    })

const uses = (code, name) => new RegExp(`\\b${name}\\b`).test(code)

/** The import statements a piece of code needs, cut to the names it uses. */
function importsFor(imports, code) {
  return imports
    .map(({ from, names, typeOnly, whole }) => {
      if (whole)
        return uses(code, whole.split(' ').pop())
          ? `import ${typeOnly ? 'type ' : ''}${whole} from '${from}'`
          : undefined
      const used = names.filter((name) =>
        uses(code, name.split(/\s+as\s+/).pop()),
      )
      if (!used.length) return undefined
      return `import ${typeOnly ? 'type ' : ''}{ ${used.join(', ')} } from '${from}'`
    })
    .filter(Boolean)
}

const MAX_TEXT = 100

/** Long sample prose (a string or text on its own line) cut to its first words. */
const shortProse = (code) =>
  code.replace(
    /^(\s*)("?)([^\s"<>{}=][^"<>{}=]*)("?,?)$/gm,
    (line, indent, open, prose, close) =>
      prose.length <= MAX_TEXT
        ? line
        : `${indent}${open}${prose.slice(0, prose.lastIndexOf(' ', MAX_TEXT))}…${close}`,
  )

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
 * the `main` section, else the first one short enough to read at a glance, with its imports and
 * data.
 */
export function parseShadcnExample(text, main) {
  const chunks = topLevelChunks(cleanShadcnExample(text))
  const imports = chunks
    .filter((chunk) => chunk.code.startsWith('import'))
    .map((chunk) => {
      const match =
        /^import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["']/.exec(
          chunk.code,
        )
      // `import * as React from "react"` or a default import.
      const whole =
        /^import\s+(type\s+)?(\*\s+as\s+\w+|\w+)\s+from\s+["']([^"']+)["']/.exec(
          chunk.code,
        )
      if (whole)
        return {
          typeOnly: Boolean(whole[1]),
          from: whole[3],
          names: [],
          whole: whole[2],
        }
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
  const mainCandidate = candidates.find(({ section }) => section.name === main)
  if (main && !mainCandidate)
    throw new Error(`No example function "${main}": update MAIN_EXAMPLE.`)
  const primary =
    mainCandidate ??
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
    compactExample: primary && shortProse(primary.code),
  }
}

/** One line of a shadcn example that uses `pattern`, as a short usage hint. */
const sampleLine = (example, pattern) =>
  example
    ?.split('\n')
    .map((line) => line.trim())
    .find((line) => pattern.test(line) && line.length <= 110)

/**
 * Notes for components built on UI SDK (`@ui-sdk/react`): how its API differs from the Radix and
 * Base UI shadcn examples people (and models) remember.
 */
function uiSdkNotes(root, name, text, exports, example) {
  // A patched component may reach its UI SDK part through Bonyad's own shared file.
  const shared = [
    ...text.matchAll(/from\s+["']@\/(components\/bonyad\/shared\/[\w-]+)["']/g),
  ]
    .map((match) => join(root, 'packages/ui/src', `${match[1]}.tsx`))
    .filter((file) => existsSync(file))
    .map(read)
  const primitive = [
    ...[text, ...shared]
      .join('\n')
      .matchAll(/from\s+["']@ui-sdk\/react\/([\w-]+)["']/g),
  ].map((match) => match[1])
  if (!primitive.length) return []
  const notes = []
  const parts = exports.filter((e) => /^[A-Z]/.test(e)).join('|')
  // A line of this component's own example that uses `render` on one of its parts.
  const renderLine = sampleLine(
    example,
    new RegExp(`<(?:${parts})\\b[^>]*\\brender=\\{<`),
  )
  notes.push(
    `UI SDK, not Radix or Base UI: compose with \`render\`, never \`asChild\` or \`nativeButton\`${renderLine ? `, e.g. \`${renderLine}\`` : ''}.`,
  )
  const main = pascal(name)
  if (
    exports.includes(`${main}Value`) &&
    example &&
    new RegExp(`<${main}\\b[^>]*\\bitems=`).test(example)
  ) {
    const itemsLine = sampleLine(
      example,
      new RegExp(`<${main}\\b[^>]*\\bitems=`),
    )
    notes.push(
      name === 'combobox'
        ? `Pass the options as \`items\` on the root (${itemsLine ? `\`${itemsLine}\`` : '`<Combobox items={frameworks}>`'}): it filters them and renders each through \`ComboboxList\`'s child function.`
        : `Pass \`items\` (\`{ label, value }[]\`, or a list of strings) on the root (${itemsLine ? `\`${itemsLine}\`` : `\`<${main} items={items}>\``}) so \`${main}Value\` shows the selected item's label instead of its raw value.`,
    )
  }
  if (primitive.some((p) => /^(progress|meter)$/.test(p)))
    notes.unshift(
      `Name every bar: put a \`${main}Label\` inside \`${main}\`, or give it an \`aria-label\` (\`<${main} value={40} aria-label="…" />\`). A bar with no name fails accessibility checks (axe \`${name === 'meter' ? 'aria-meter-name' : 'aria-progressbar-name'}\`).`,
    )
  if (primitive.includes('slider'))
    notes.push(
      'Give `Slider` an accessible name: `aria-label` or `aria-labelledby` for a single name, or `getAriaLabel={(i) => (i === 0 ? "Minimum" : "Maximum")}` to name each thumb of a range slider.',
    )
  return notes
}

/** `{ [uiComponent]: { name: 'field.<Name>', difference } }` from Ravand's form fields (an exact name wins). */
function ravandFieldLinks(root) {
  const links = {}
  if (!existsSync(join(root, 'packages/ravand/src/form/fields'))) return links
  for (const field of ravandFields(root)) {
    if (!field.uiComponent) continue
    const exact =
      pascal(field.uiComponent).toLowerCase() === field.name.toLowerCase()
    if (!links[field.uiComponent] || exact)
      links[field.uiComponent] = {
        name: `field.${field.name}`,
        difference: field.difference,
      }
  }
  return links
}

function resolveUiModule(root, fromFile, specifier) {
  if (specifier.startsWith('@/'))
    return resolveImport(
      join(root, 'packages/ui/src/x.ts'),
      `./${specifier.slice(2)}`,
    )
  if (specifier.startsWith('.')) return resolveImport(fromFile, specifier)
  return undefined
}

function libExports(root, relPath) {
  const file = join(root, 'packages/ui/src', relPath)
  const text = read(file)
  const reExportMap = new Map()
  for (const statement of reExports(text)) {
    const target = resolveUiModule(root, file, statement.from)
    if (!target) continue
    const targetText = read(target)
    for (const { local, exported } of statement.names)
      reExportMap.set(exported, { local, targetText })
  }
  return exportListNames(text).map((name) => {
    let declaration = findDeclaration(text, name)
    if (!declaration && reExportMap.has(name)) {
      const { local, targetText } = reExportMap.get(name)
      declaration = findDeclaration(targetText, local)
    }
    return {
      name,
      signature: declaration?.source,
      description: declaration?.jsdoc?.description ?? '',
      examples: declaration?.jsdoc?.examples ?? [],
    }
  })
}

/**
 * What each colour is for. The theme page shows it next to the colour's hex, because an agent
 * can't tell from a name or an oklch() value which colour it is choosing.
 */
export const COLOUR_USES = {
  primary:
    'The main action of the page or dialog (save, confirm, continue), links, the active item. One per view.',
  success:
    'Something went well or is approved: paid, delivered, active, verified, a rise in a number; the «approve» button beside a «reject» one.',
  warning:
    'Needs attention, nothing has failed yet: waiting for approval, low stock, near its deadline, unsaved changes.',
  info: 'Neutral news or a step in progress: in transit, processing, new, a hint.',
  destructive:
    'An error, or an action that can’t be undone: failed, cancelled, out of stock, delete, reject.',
  secondary: 'A quiet button or badge: no meaning of its own, draft, archived.',
  muted: 'A quiet surface; `text-muted-foreground` is for secondary text.',
}

/** `oklch(L C H)` as `#rrggbb`; undefined for a value with alpha or a `var()`. */
export function oklchToHex(value) {
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value ?? '')
  if (!match) return undefined
  const [lightness, chroma, hue] = match.slice(1).map(Number)
  const a = chroma * Math.cos((hue * Math.PI) / 180)
  const b = chroma * Math.sin((hue * Math.PI) / 180)
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  const channels = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => {
    const linear = Math.min(1, Math.max(0, channel))
    const srgb =
      linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055
    return Math.round(srgb * 255)
      .toString(16)
      .padStart(2, '0')
  })
  return `#${channels.join('')}`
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
        v.trim().replace(/\s+/g, ' '),
      ]),
    )
  }
  // The tokens with a Tailwind colour class (`--color-card: var(--card)` → `bg-card`).
  const globals = read(join(root, 'packages/ui/src/styles/globals.css'))
  const classes = [
    ...`${globals}\n${css}`.matchAll(/--color-([\w-]+):\s*var\(--\1\)/g),
  ].map((match) => match[1])
  const light = { ...block(':root'), ...block(':root:not(.dark)') }
  const dark = block('.dark')
  return {
    classes,
    light,
    dark,
    colours: Object.entries(COLOUR_USES).map(([name, use]) => ({
      name,
      use,
      light: oklchToHex(light[name]),
      dark: oklchToHex(dark[name]),
    })),
    source: css,
  }
}

/**
 * The types the components' pages mention but a component does not export (`UiStrings`,
 * `TriggerMenuItemProps`), so that `ui_get_component` can answer for every name it shows.
 */
function otherTypes(root, components) {
  const src = join(root, 'packages/ui/src')
  const dirs = ['lib', 'components/bonyad/shared', 'components/bonyad']
  const exported = new Set(components.flatMap((entry) => entry.exports))
  const types = new Map()
  for (const dir of dirs)
    for (const file of readdirSync(join(src, dir))) {
      if (!/\.tsx?$/.test(file) || file.includes('.test.')) continue
      const text = read(join(src, dir, file))
      for (const [, isPublic, name] of text.matchAll(
        /^(export )?(?:type|interface) (\w+)/gm,
      )) {
        if (exported.has(name) || types.has(name)) continue
        const subpath = `${dir === 'lib' ? 'lib/' : ''}${file.replace(/\.tsx?$/, '')}`
        types.set(name, {
          name,
          // Only what an app can import has a path.
          ...(isPublic && dir === 'lib'
            ? { importPath: `@bonyad/ui/${subpath}` }
            : {}),
          description: findDeclaration(text, name).jsdoc?.description ?? '',
          signature: findDeclaration(text, name).source.trim(),
          usedBy: components
            .filter((entry) =>
              new RegExp(`\\b${name}\\b`).test(
                entry.source ??
                  read(join(src, 'components/ui', `${entry.name}.tsx`)),
              ),
            )
            .map((entry) => entry.name),
        })
      }
    }
  return [...types.values()].filter(
    (type) => type.importPath || type.usedBy.length,
  )
}

const kebab = (name) =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

const sdkSlotMapCache = new Map()

/**
 * Maps each exported React component of `@ui-sdk/react/<mod>` to the DOM `data-slot` value(s) it
 * renders at runtime (context-only roots such as `Dialog` or `Combobox` have none).
 */
function sdkModuleSlotMap(root, mod) {
  const key = `${root}:${mod}`
  if (sdkSlotMapCache.has(key)) return sdkSlotMapCache.get(key)
  const reactFile = join(
    root,
    'packages/ui/node_modules/@ui-sdk/react/dist',
    `${mod}.js`,
  )
  const map = new Map()
  sdkSlotMapCache.set(key, map)
  if (!existsSync(reactFile)) return map
  const text = read(reactFile)
  const coreMod =
    /from\s+["']@ui-sdk\/core\/([\w-]+)["']/.exec(text)?.[1] ?? mod
  let owner = coreMod
  const coreFile = join(
    root,
    'packages/ui/node_modules/@ui-sdk/core/dist/components',
    coreMod,
    `${coreMod}.js`,
  )
  if (existsSync(coreFile)) {
    const declared = /name:\s*["']([\w-]+)["']/.exec(read(coreFile))?.[1]
    if (declared) owner = declared
  }
  const slotName = (slot) => (slot === 'root' ? owner : `${owner}-${slot}`)
  const partVars = new Set(
    [
      ...text.matchAll(/^var\s+(\w+)\s*=\s*(?:createParts|dialogParts)\(/gm),
    ].map((m) => m[1]),
  )
  const dialogPartVars = new Set(
    [...text.matchAll(/^var\s+(\w+)\s*=\s*dialogParts\(/gm)].map((m) => m[1]),
  )
  const partPropToSlot = (varName, prop) => {
    if (!partVars.has(varName)) return undefined
    const slot = kebab(prop)
    if (dialogPartVars.has(varName) && slot === 'root') return undefined
    return slotName(slot)
  }

  // `var ComboboxItem = parts.Item` / `parts["group-label"]`
  for (const match of text.matchAll(
    /^var\s+(\w+)\s*=\s*(\w+)\.(?:"([\w-]+)"|(\w+))/gm,
  )) {
    const slot = partPropToSlot(match[2], match[3] ?? match[4])
    if (slot) map.set(match[1], [slot])
  }

  // Top-level functions and wrapped components (`var X = notLabel(function …)`).
  const blocks = new Map()
  const decls = [
    ...text.matchAll(
      /^(?:function\s+(\w+)\(|var\s+([A-Z]\w*)\s*=\s*(?:\/\*[^*]*\*\/\s*)?\w+\(\s*function\b)/gm,
    ),
  ]
  for (let i = 0; i < decls.length; i++) {
    const name = decls[i][1] ?? decls[i][2]
    const start = decls[i].index
    const end = i + 1 < decls.length ? decls[i + 1].index : text.length
    blocks.set(name, text.slice(start, end))
  }
  const slotsOfBlock = (name, seen = new Set()) => {
    if (seen.has(name)) return []
    seen.add(name)
    const body = blocks.get(name)
    if (!body) return []
    const found = []
    for (const match of body.matchAll(
      /usePart\(\s*\w+\s*,\s*["']([\w-]+)["']/g,
    ))
      found.push(slotName(match[1]))
    for (const match of body.matchAll(
      /jsxs?\(\s*(\w+)\.(?:"([\w-]+)"|([A-Z]\w*))\s*,/g,
    )) {
      const slot = partPropToSlot(match[1], match[2] ?? match[3])
      if (slot) found.push(slot)
    }
    for (const match of body.matchAll(/jsxs?\(\s*([A-Z]\w*)\s*,/g)) {
      if (blocks.has(match[1])) found.push(...slotsOfBlock(match[1], seen))
    }
    return [...new Set(found)]
  }
  for (const name of blocks.keys()) {
    const found = slotsOfBlock(name)
    if (found.length) map.set(name, found)
  }
  return map
}

/** DOM `data-slot` parts rendered by `@ui-sdk/react` primitives used in a component file, plus explicit `data-slot` attributes. */
function componentDataSlots(root, text) {
  const slots = []
  for (const match of text.matchAll(
    /import\s+\*\s+as\s+(\w+)\s+from\s+["']@ui-sdk\/react\/([\w-]+)["']/g,
  )) {
    const [, alias, mod] = match
    if (mod === 'primitive') continue
    const slotMap = sdkModuleSlotMap(root, mod)
    const used = [
      ...new Set(
        // `useLabelPart(SelectPrimitive.SelectGroupLabel)` renders its argument.
        [...text.matchAll(new RegExp(`[<(]${alias}\\.(\\w+)`, 'g'))].map(
          (m) => m[1],
        ),
      ),
    ]
    for (const part of used) slots.push(...(slotMap.get(part) ?? []))
  }
  for (const match of text.matchAll(
    /import\s+\{([^}]+)\}\s+from\s+["']@ui-sdk\/react\/([\w-]+)["']/g,
  )) {
    const [, specifiers, mod] = match
    if (mod === 'primitive') continue
    const slotMap = sdkModuleSlotMap(root, mod)
    for (const part of specifiers.split(',')) {
      const trimmed = part.trim()
      if (!trimmed || trimmed.startsWith('type ')) continue
      const [imported, local = imported] = trimmed
        .split(/\s+as\s+/)
        .map((s) => s.trim())
      if (new RegExp(`<${local}\\b`).test(text))
        slots.push(...(slotMap.get(imported) ?? []))
    }
  }
  slots.push(...dataSlots(text))
  return [...new Set(slots)]
}

/** `examplesPath`: where to read shadcn's examples (the docs site reads the English ones). */
export function buildUiManifest(
  root,
  { examplesPath = STORYBOOK_EXAMPLES } = {},
) {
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

  const types = readUiTypes(root)
  const components = []
  for (const file of componentFiles(root, 'ui')) {
    const name = file.replace(/\.tsx$/, '')
    const text = read(join(root, 'packages/ui/src/components/ui', file))
    const exampleFile = join(root, examplesPath, `${name}-example.tsx`)
    const rawExample = existsSync(exampleFile) ? read(exampleFile) : undefined
    const parsed = rawExample
      ? parseShadcnExample(rawExample, MAIN_EXAMPLE[name])
      : undefined
    const written = HAND_WRITTEN[name]
    const entries = exportEntries(text)
    const exports = exportListNames(text)
    components.push({
      name,
      kind: 'shadcn',
      title: described[name]?.title ?? pascal(name),
      category: described[name]?.category ?? 'Misc',
      description: written?.description ?? described[name]?.description ?? '',
      importPath: `${pkg.name}/${name}`,
      exports,
      ...imports(entries),
      variants: tvConfigs(text),
      dataSlots: componentDataSlots(root, text),
      synonyms: SYNONYMS[name] ?? [],
      shadcnDocs: `https://ui.shadcn.com/docs/components/base/${name}`,
      story: lock.noExample?.includes(name)
        ? undefined
        : `ui-${name}--all-states`,
      notes: [
        ...(written?.notes ?? []),
        ...uiSdkNotes(root, name, text, exports, rawExample),
      ],
      props: written?.props,
      ...resolvedParts(
        types,
        `ui/${file}`,
        tvConfigs(text),
        written?.props,
        written?.ownParts,
      ),
      compactExample: written?.example,
      ravandField: fieldLinks[name]?.name,
      ravandDifference: fieldLinks[name]?.difference,
      ...(parsed && {
        exampleNames: parsed.exampleNames,
        exampleSections: parsed.exampleSections,
        exampleImports: parsed.exampleImports,
        exampleHelpers: parsed.exampleHelpers,
        compactExample: written?.example ?? parsed.compactExample,
      }),
    })
  }
  for (const file of componentFiles(root, 'bonyad')) {
    const name = file.replace(/\.tsx$/, '')
    const path = join(root, 'packages/ui/src/components/bonyad', file)
    const text = read(path)
    const entries = exportEntries(text)
    const details = additionDetails(root, path, text, name, entries)
    for (const entry of details.additionalExports)
      if (POINTS_AT_UI_SDK.test(entry.signature ?? ''))
        entry.signature =
          types.signature(`bonyad/${file}`, entry.name) ?? entry.signature
    const exports = exportListNames(text)
    components.push({
      name,
      kind: 'addition',
      title: pascal(name).replace(/([a-z])([A-Z])/g, '$1 $2'),
      category: 'Bonyad additions',
      description: details.description,
      importPath: `${pkg.name}/${name}`,
      exports,
      ...imports(entries),
      variants: tvConfigs(text),
      dataSlots: componentDataSlots(root, text),
      synonyms: SYNONYMS[name] ?? [],
      props: HAND_WRITTEN[name]?.props ?? details.props,
      ...resolvedParts(
        types,
        `bonyad/${file}`,
        tvConfigs(text),
        [
          details.props,
          ...details.additionalExports.map((entry) => entry.signature),
        ].join('\n'),
        HAND_WRITTEN[name]?.ownParts,
      ),
      functions: HAND_WRITTEN[name]?.functions,
      additionalExports: details.additionalExports.filter(
        (entry) => !HAND_WRITTEN[name]?.inner?.includes(entry.name),
      ),
      examples: details.examples,
      compactExample: details.examples[0]?.replace(/^```\w*\n?|```$/g, ''),
      notes: [
        ...(HAND_WRITTEN[name]?.notes ?? []),
        ...uiSdkNotes(root, name, text, exports, details.examples[0]),
      ],
      ravandField: fieldLinks[name]?.name,
      ravandDifference: fieldLinks[name]?.difference,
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
      style: 'ui-sdk-vega',
      iconLibrary: 'tabler',
      rtl: true,
    },
    rules: RULES,
    words: { same: SAME_WORDS, stop: STOP_WORDS },
    components,
    types: otherTypes(root, components),
    locale: libExports(root, 'lib/locale.ts'),
    persian: libExports(root, 'lib/persian.ts'),
    theme: themeTokens(root),
    readme: read(join(root, 'packages/ui/README.md')),
  }
}
