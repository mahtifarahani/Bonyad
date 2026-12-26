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
]

export const componentTitle = title
