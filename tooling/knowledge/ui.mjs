// Builds the @bonyad/ui knowledge manifest from the package's own source.
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import {
  dataSlots,
  exportListNames,
  findDeclaration,
  pascal,
  read,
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
  chart: ['graph', 'recharts', 'plot'],
  direction: ['rtl', 'ltr', 'right to left'],
}

const RULES = [
  'Import one component per subpath: `@bonyad/ui/<name>` (e.g. `@bonyad/ui/button`). There is no root import.',
  'A shadcn example works after one change: `@/components/ui/<name>` → `@bonyad/ui/<name>`. `cn` and `tv` come from `tailwind-variants` (never cva, clsx or `@/lib/utils`).',
  'Icons are Tabler: `import { IconPlus } from "@tabler/icons-react"`, with `data-icon="inline-start"` / `"inline-end"` inside buttons.',
  'The app imports one stylesheet: `@import "@bonyad/ui/styles.css";` — it includes Tailwind and scans the package; do not import tailwindcss again.',
  'The page is `<html lang="fa" dir="rtl">`, and the app is wrapped in `DirectionProvider direction="rtl"` (Ravand\'s `RavandProvider` does it).',
  'Use logical classes (`ms-`, `ps-`, `start-`, `end-`, `text-start`), never `ml-` / `left-` / `text-left`.',
  'Brand colours are only `primary` (blue) and `secondary` (yellow). There are no success/warning tokens: use Badge variants (`default`, `secondary`, `destructive`, `outline`).',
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

/** Main export of an addition (`date-picker.tsx` → `DatePicker`) with its TSDoc and props type. */
function additionDetails(text, name) {
  const main = pascal(name)
  const component = findDeclaration(text, main)
  const props = findDeclaration(text, `${main}Props`)
  return {
    description: component?.jsdoc?.description ?? '',
    examples: component?.jsdoc?.examples ?? [],
    props: props?.source,
  }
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

  const components = []
  for (const file of componentFiles(root, 'ui')) {
    const name = file.replace(/\.tsx$/, '')
    const text = read(join(root, 'packages/ui/src/components/ui', file))
    const exampleFile = join(root, STORYBOOK_EXAMPLES, `${name}-example.tsx`)
    components.push({
      name,
      kind: 'shadcn',
      title: described[name]?.title ?? pascal(name),
      category: described[name]?.category ?? 'Misc',
      description: described[name]?.description ?? '',
      importPath: `${pkg.name}/${name}`,
      exports: exportListNames(text),
      variants: tvConfigs(text),
      dataSlots: dataSlots(text),
      synonyms: SYNONYMS[name] ?? [],
      shadcnDocs: `https://ui.shadcn.com/docs/components/base/${name}`,
      story: lock.noExample?.includes(name)
        ? undefined
        : `ui-${name}--all-states`,
      example: existsSync(exampleFile) ? read(exampleFile) : undefined,
    })
  }
  for (const file of componentFiles(root, 'bonyad')) {
    const name = file.replace(/\.tsx$/, '')
    const text = read(join(root, 'packages/ui/src/components/bonyad', file))
    const details = additionDetails(text, name)
    components.push({
      name,
      kind: 'addition',
      title: pascal(name).replace(/([a-z])([A-Z])/g, '$1 $2'),
      category: 'Persian additions',
      description: details.description,
      importPath: `${pkg.name}/${name}`,
      exports: exportListNames(text),
      variants: tvConfigs(text),
      dataSlots: dataSlots(text),
      synonyms: SYNONYMS[name] ?? [],
      props: details.props,
      examples: details.examples,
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
