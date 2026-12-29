import lock from '../../../../packages/ui/shadcn.lock.json'

export interface ComponentEntry {
  /** The import path after `@bonyad/ui/`. */
  name: string
  kind: 'shadcn' | 'addition'
  description?: string
  /** Storybook story id. */
  story?: string
}

const title = (name: string) =>
  name
    .split('-')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ')

const withoutExample: string[] = lock.noExample

export const shadcnComponents: ComponentEntry[] = lock.components.map(
  (name) => ({
    name,
    kind: 'shadcn',
    story: withoutExample.includes(name) ? undefined : `ui-${name}--all-states`,
  }),
)

export const additions: ComponentEntry[] = [
  {
    name: 'jalali-calendar',
    kind: 'addition',
    description:
      "shadcn's Calendar in the Jalali calendar: Persian names and digits, Saturday first.",
    story: 'bonyad-jalali-calendar--single',
  },
  {
    name: 'date-picker',
    kind: 'addition',
    description:
      'Popover + Button + locale-aware calendar (Jalali in fa-IR, Gregorian elsewhere). Value: ISO date "yyyy-MM-dd".',
    story: 'bonyad-date-picker--with-value',
  },
  {
    name: 'date-range-picker',
    kind: 'addition',
    description:
      'The same in range mode, two months. Value: { from, to? } in ISO dates.',
    story: 'bonyad-date-picker--range',
  },
  {
    name: 'number-input',
    kind: 'addition',
    description:
      'A spinbutton on raqam: accepts Persian, Arabic, Devanagari and Latin digits; follows LocaleProvider for formatting. Value: number | null.',
    story: 'bonyad-number-input--all-states',
  },
  {
    name: 'money-input',
    kind: 'addition',
    description:
      'NumberInput in an InputGroup with a currency or unit addon (toman by default in Persian, ISO currency or custom unit elsewhere), always grouped.',
    story: 'bonyad-number-input--money',
  },
  {
    name: 'password-input',
    kind: 'addition',
    description: 'InputGroup with a show / hide toggle (aria-pressed).',
    story: 'bonyad-password-input--all-states',
  },
  {
    name: 'file-dropzone',
    kind: 'addition',
    description:
      'Empty-style drop area + Item list; drop, or pick with the button. Value: File[].',
    story: 'bonyad-file-dropzone--with-files',
  },
  {
    name: 'bottom-navigation',
    kind: 'addition',
    description:
      'Animated mobile bottom navigation bar (floating & docked) with sliding active indicator, spring icon lift, RTL/LTR support, and Apple iOS safe-area insets.',
    story: 'bonyad-bottom-navigation--floating',
  },
  {
    name: 'autocomplete',
    kind: 'addition',
    description:
      'Free-text input with suggestions on UI SDK: local or server items, groups, and a drawer on phones. Value: string.',
    story: 'bonyad-autocomplete--all-states',
  },
  {
    name: 'chart',
    kind: 'addition',
    description:
      'TanStack Charts wired to Bonyad theme tokens and LocaleProvider formatting (bar, line, area, pie, donut).',
    story: 'bonyad-chart--all-charts',
  },
  {
    name: 'color-picker',
    kind: 'addition',
    description:
      'Color area, hue slider, hex input, optional alpha channel, presets, and eyedropper on UI SDK. Value: hex string.',
    story: 'bonyad-color-picker--all-states',
  },
  {
    name: 'date-input',
    kind: 'addition',
    description:
      'Part-by-part typed date input on UI SDK: Jalali in fa-IR, Gregorian elsewhere; accepts Persian, Arabic, and Latin digits. Value: ISO "yyyy-MM-dd" | null.',
    story: 'bonyad-date-input--all-states',
  },
  {
    name: 'direction',
    kind: 'addition',
    description:
      'DirectionProvider and useDirection() for independent RTL / LTR reading direction.',
    story: 'bonyad-direction--both-directions',
  },
  {
    name: 'image-cropper',
    kind: 'addition',
    description:
      'Crop photos or avatars with move, resize, zoom, rotate, flip, and aspectRatio; cropImage returns a File.',
    story: 'bonyad-image-cropper--product-photo',
  },
  {
    name: 'listbox',
    kind: 'addition',
    description:
      'Always-open Select list on the page: single or multiple selection, groups, icons, and scrolling.',
    story: 'bonyad-listbox--with-icons',
  },
  {
    name: 'locale',
    kind: 'addition',
    description:
      'LocaleProvider and useLocale() for locale-driven UI strings, numbers, money, dates, and calendars.',
    story: 'bonyad-locale--side-by-side',
  },
  {
    name: 'meter',
    kind: 'addition',
    description:
      'Scalar measurement in a known range (stock, quota) with low / high / optimum status colours.',
    story: 'bonyad-meter--all-states',
  },
  {
    name: 'number-stepper',
    kind: 'addition',
    description:
      'Quantity stepper (- / input / +) built with raqam inside InputGroup, respecting min/max and locale digits. Value: number | null.',
    story: 'bonyad-number-stepper--all-states',
  },
  {
    name: 'rating',
    kind: 'addition',
    description:
      'Star rating (1–5, interactive radiogroup or read-only with halves/averages) filling from inline start. Value: number | null.',
    story: 'bonyad-rating--all-states',
  },
  {
    name: 'segmented-control',
    kind: 'addition',
    description:
      'Single-choice radiogroup with a sliding capsule indicator for form and setting values. Value: string | null.',
    story: 'bonyad-segmented-control--all-states',
  },
  {
    name: 'stepper',
    kind: 'addition',
    description:
      'Multi-step flow (horizontal & vertical) with done, current, error, and disabled states, RTL connectors, and locale digits.',
    story: 'bonyad-stepper--horizontal',
  },
  {
    name: 'time-input',
    kind: 'addition',
    description:
      'Part-by-part typed time input on UI SDK: 24- or 12-hour format by locale and digits. Value: "HH:mm" | null.',
    story: 'bonyad-time-input--all-states',
  },
  {
    name: 'timeline',
    kind: 'addition',
    description:
      'Chronological event list (order history, activity log) with status dots or icons, current marker, and locale dates.',
    story: 'bonyad-timeline--order-history',
  },
  {
    name: 'token-input',
    kind: 'addition',
    description:
      'Tags, emails, or codes as chips with Enter/comma/paste support, duplicate and invalid indicators, max, and suggestions. Value: string[].',
    story: 'bonyad-token-input--all-states',
  },
  {
    name: 'toolbar',
    kind: 'addition',
    description:
      'Action bar for Button, Toggle, ToggleGroup, Select, and menus with one tab stop and arrow-key navigation.',
    story: 'bonyad-toolbar--over-a-table',
  },
  {
    name: 'tour',
    kind: 'addition',
    description:
      'Guided tour that dims the page, lights up one element after another, and explains each in a card with Next, Previous, and Skip.',
    story: 'bonyad-tour--first-visit',
  },
  {
    name: 'tree',
    kind: 'addition',
    description:
      'Expandable hierarchy with single or multiple selection, indeterminate checkboxes, and lazy server-loaded children.',
    story: 'bonyad-tree--categories',
  },
  {
    name: 'trigger-menu',
    kind: 'addition',
    description:
      '@ mentions and / commands inside a Textarea with the suggestion list anchored at the caret.',
    story: 'bonyad-trigger-menu--all-states',
  },
  {
    name: 'truncate',
    kind: 'addition',
    description:
      'Single-line ellipsis text that shows the full content in a Tooltip on hover or focus only when actually overflowing.',
    story: 'bonyad-truncate--overflow-and-short',
  },
  {
    name: 'waterfall',
    kind: 'addition',
    description:
      'Nested request trace timeline rendering spans as bars on a shared time axis with locale digits.',
    story: 'bonyad-waterfall--request-trace',
  },
]

export const componentTitle = title
