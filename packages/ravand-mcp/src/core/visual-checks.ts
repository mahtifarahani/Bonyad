// Checks for faults people see at once in real panels: a status in two colours, a donut nobody can
// read, a bar chart that exaggerates, a breadcrumb without the record, a card led by a code.
import { posix } from 'node:path'

import { closing } from './filter-options.js'

export interface VisualHit {
  index: number
  message: string
  fix: string
}

type ColorMap = Map<string, string>

const BADGE_COLOR =
  /^(?:success|warning|info|destructive|secondary|primary|default)$/
const STATUS_COLOR = /^(?:success|warning|info|destructive)$/

/** `const X = { key: 'color' }` and `const X = { key: { color: 'color' } }`, when every value is a colour. */
function colorMaps(text: string, isColor: RegExp) {
  const maps: { name: string; index: number; colors: ColorMap }[] = []
  for (const match of text.matchAll(/\bconst\s+(\w+)[^=;]*=\s*(?=\{)/g)) {
    const open = match.index + match[0].length
    const body = text.slice(open + 1, closing(text, open))
    const entries = [
      ...body.matchAll(
        /['"]?([\w-]+)['"]?\s*:\s*(?:['"]([^'"]*)['"]|\{[^{}]*?\bcolor\s*:\s*['"]([^'"]*)['"][^{}]*\})/g,
      ),
    ].map(([, key, flat, nested]) => [key!, flat ?? nested!] as const)
    if (
      entries.length < 2 ||
      !entries.every(([, value]) => isColor.test(value))
    )
      continue
    maps.push({
      name: match[1]!,
      index: match.index,
      colors: new Map(entries),
    })
  }
  return maps
}

/** The badge colours of every status record of the app, for `statusColors`. */
export const badgeColors = (sources: Map<string, string>): ColorMap[] =>
  [...sources.values()].flatMap((text) =>
    colorMaps(text, BADGE_COLOR).map(({ colors }) => colors),
  )

/** A chart's own colours for a status that has other colours on its badges. */
export function statusColors(text: string, badges: ColorMap[]): VisualHit[] {
  if (!text.includes('var(--')) return []
  return colorMaps(text, /^var\(--[\w-]+\)$/).flatMap(
    ({ name, index, colors }) => {
      const wrong = badges
        // Exactly the same statuses: two of three may just be two lines of a chart.
        .filter(
          (badge) =>
            badge.size === colors.size &&
            [...colors.keys()].every((key) => badge.has(key)),
        )
        .map((badge) =>
          [...colors].filter(
            ([key, value]) =>
              STATUS_COLOR.test(badge.get(key)!) &&
              value.replace('--color-', '--') !== `var(--${badge.get(key)})`,
          ),
        )
      // Another record with the same keys may agree with the chart.
      if (!wrong.length || wrong.some((keys) => !keys.length)) return []
      const [key, value] = wrong[0]![0]!
      return [
        {
          index,
          message: `${name} gives "${key}" ${value}, but its badge has another colour: one status, two colours`,
          fix: `Take the chart's colours from the badge's record: \`var(--\${STATUS_COLORS[status]})\` (for "secondary": var(--muted-foreground)).`,
        },
      ]
    },
  )
}

/** A donut whose numbers show only on hover, or whose centre is a number of nothing. */
export function donutNumbers(text: string): VisualHit[] {
  if (!/\bradialArc\(/.test(text)) return []
  const hits: VisualHit[] = []
  const legend = text.search(/<ChartLegend\b/)
  if (legend !== -1 && !/\blabel\s*:\s*`[^`]*\$\{[^`]*\bformat/.test(text))
    hits.push({
      index: legend,
      message: "the donut's legend has no numbers: they show only on hover",
      fix: 'Replace <ChartLegend /> with a list under the donut: colour, label, count and percent per row (StatusBreakdownChart in the recipe).',
    })
  const centres = [...text.matchAll(/\bradialText\(/g)]
  const bare =
    /\bradialText\(\s*\[\s*\{\s*\w+\s*:\s*(?:\w+\.)?format(?:Number|Digits)\([^(){}]*\)\s*,?\s*\}\s*,?\s*\]/.exec(
      text,
    )
  if (bare && centres.length === 1)
    hits.push({
      index: bare.index,
      message: 'the number in the donut does not say what it counts',
      fix: 'Add its unit to the label: `${formatNumber(total)} orders`.',
    })
  return hits
}

/** A bar chart whose axis starts above zero: a bar's length is then not its value. */
export function barsFromZero(text: string): VisualHit[] {
  if (!/\bbar[XY]\(/.test(text) || /\b(?:line|area)[XY]\(/.test(text)) return []
  return [...text.matchAll(/\.domain\(\[\s*([^,\]]+)/g)]
    .filter(
      ([, start]) =>
        /^(?:0?\.\d*)?[1-9]/.test(start!) ||
        /^(?:Math\.)?min\((?!\s*0\b)/.test(start!),
    )
    .map(({ index }) => ({
      index,
      message: 'the bars do not start at zero, so small differences look large',
      fix: 'Use scale: scaleLinear with nice: true, or a domain that starts at 0.',
    }))
}

const HEAD =
  'head: ({ loaderData }) => ({ meta: loaderData ? [{ title: loaderData.name }] : undefined })'

/** A record's page (`…/$id`) whose breadcrumb says «Customer» for every customer, or skips the list. */
export function recordTitles(
  file: string,
  text: string,
  all: Set<string>,
): VisualHit[] {
  const hits: VisualHit[] = []
  const noName = (options: string, index: number) => {
    if (
      /\btitle\b/.test(options) &&
      !/\bhead\s*[:(]|\btab\s*:|\.\.\./.test(options)
    )
      hits.push({
        index,
        message:
          "the breadcrumb and the browser tab show the same words for every record, not the record's name",
        fix: `Add ${HEAD} after the route's loader (loader first: TypeScript reads loaderData from it).`,
      })
  }
  if (file.startsWith('routes/')) {
    const route = /\bcreateFileRoute\(\s*['"]([^'"]+)['"]\s*\)/.exec(text)
    if (!route || !/\/\$\w+\/?$/.test(route[1]!)) return []
    noName(text.slice(route.index + route[0].length), route.index)
    const section = posix.dirname(file).replace(/\/\$\w+$/, '')
    const own = /\/(?!\()([\w-]+)$/.exec(section)
    if (
      own &&
      !['/__layout', '/route', ''].some((name) =>
        all.has(`${section}${name}.tsx`),
      )
    )
      hits.push({
        index: route.index,
        message: `the breadcrumb of this record has no link to its list: ${section} has no layout route`,
        fix: `Add ${section}/__layout.tsx with staticData: { title: '…', permission: '…' } (no component), like \`ravand add list\` writes.`,
      })
    return hits
  }
  for (const { index, 0: call } of text.matchAll(/\bcreateRoute\(\s*(?=\{)/g)) {
    const open = index + call.length
    const options = text.slice(open, closing(text, open))
    const path = /\bpath\s*:\s*['"]([^'"]*\$\w+)\/?['"]/.exec(options)?.[1]
    if (!path) continue
    noName(options, index)
    const parent = /\bgetParentRoute\s*:\s*\(\)\s*=>\s*(\w+)/.exec(options)?.[1]
    if (/\w\/\$/.test(path) && parent && /^(?:panel|root|app)/i.test(parent))
      hits.push({
        index,
        message: `the breadcrumb of '${path}' has no link to its list: the route sits straight under ${parent}`,
        fix: `Give the list a section route with staticData.title (path: '${path.replace(/^\/|\/\$.*$/g, '')}'), and make the list (path: '/') and this page (path: '${path.slice(path.lastIndexOf('$'))}') its children.`,
      })
  }
  return hits
}

/** A phone card led by a code although the row has a name. */
export function cardTitles(text: string): VisualHit[] {
  if (!/\bcard\s*:\s*['"]title['"]/.test(text)) return []
  const columns = [
    ...text.matchAll(/\baccessor\(\s*['"](\w+)['"]\s*,\s*(?=\{)/g),
  ].map((match) => {
    const open = match.index + match[0].length
    return {
      key: match[1]!,
      index: match.index,
      options: text.slice(open, closing(text, open)),
    }
  })
  const name = columns.find(({ key }) => /^(?:name|title|fullName)$/.test(key))
  if (!name) return []
  return columns
    .filter(
      ({ key, options }) =>
        /^(?:id|sku|mrn|code|number|reference|\w+(?:Code|Number|No))$/.test(
          key,
        ) && /\bcard\s*:\s*['"]title['"]/.test(options),
    )
    .map(({ key, index }) => ({
      index,
      message: `on a phone each card is titled by "${key}", not by its "${name.key}"`,
      fix: `Move meta: { card: 'title' } to the "${name.key}" column, and give "${key}" card: 'subtitle'.`,
    }))
}

/** «ریال» written by hand in a panel whose amounts are in toman: ten times off. */
export function rialTexts(text: string): VisualHit[] {
  return [...text.matchAll(/(?<![\p{L}\p{M}])ریالی?(?![\p{L}\p{M}])/gu)].map(
    ({ index }) => ({
      index,
      message: 'this text says rial, but the panel formats money in toman',
      fix: 'Write تومان (formatMoney and MoneyCell add it themselves), or show every amount in rial with unit="ریال".',
    }),
  )
}

/** Number cards two or more across on a phone: a card is then about 140px wide, and a long amount is cut. */
export function phoneCards(file: string, text: string): VisualHit[] {
  if (/Skeleton/.test(file)) return []
  return [
    ...text.matchAll(
      /<\w+\s[^<>]*\bclassName=['"]([^'"]*\bgrid\b[^'"]*)['"][^<>]*>/g,
    ),
  ]
    .filter(
      ({ index, 0: tag, 1: classes }) =>
        /(?:^|\s)grid-cols-[2-9]\b/.test(classes!) &&
        /<(?:Card|\w*(?:Stat|Kpi|KPI|Metric)\w*Card)\b/.test(
          // Up to the first closing tag: what the grid itself holds.
          text.slice(index + tag.length).split('</', 1)[0]!,
        ),
    )
    .map(({ index }) => ({
      index,
      message:
        'two number cards share a row on a phone: a long amount is cut in the middle',
      fix: 'One column on a phone: grid gap-4 sm:grid-cols-2 xl:grid-cols-4.',
    }))
}

interface MenuEntry {
  file: string
  index: number
  title?: string
  order: number
  bottom?: boolean
  short: boolean
}

/** Every `staticData` with a `menu`, in the menu's order. */
export function menuEntries(sources: Map<string, string>): MenuEntry[] {
  return [...sources]
    .flatMap(([file, text]) =>
      [...text.matchAll(/\bstaticData\s*:\s*(?=\{)/g)].flatMap((match) => {
        const open = match.index + match[0].length
        const data = text.slice(open, closing(text, open))
        const menu = /\bmenu\s*:\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)/.exec(data)
        if (!menu) return []
        const options = menu[1]!
        return [
          {
            file,
            index: open + menu.index,
            title: /\btitle\s*:\s*(['"])(.*?)\1/.exec(data)?.[2],
            order: Number(/\border\s*:\s*([\d.]+)/.exec(options)?.[1] ?? 1e9),
            bottom: /\bbottom\s*:\s*true\b/.test(options)
              ? true
              : /\bbottom\s*:\s*false\b/.test(options)
                ? false
                : undefined,
            short: /\bshortTitle\b/.test(options),
          },
        ]
      }),
    )
    .toSorted((a, b) => a.order - b.order)
}

/** A label's width in the bottom bar, within 2px of the browser for the panel's font. */
const labelWidth = (label: string) =>
  [...label].reduce(
    (sum, letter) =>
      sum +
      (letter === '\u200c'
        ? 0
        : /[iljtfI1.\s]/.test(letter)
          ? 3.3
          : /[mwMW]/.test(letter)
            ? 9.5
            : 6.1),
    0,
  )

/** Titles too long for the phone's bottom bar (320px wide), as `MainLayout` fills it. */
export function longMenuTitles(
  entries: MenuEntry[],
  file: string,
): VisualHit[] {
  const pinned = entries.filter(({ bottom }) => bottom)
  const candidates = pinned.length
    ? pinned
    : entries.filter(({ bottom }) => bottom !== false)
  const more = candidates.length > 5 || candidates.length < entries.length
  const shown = candidates.slice(0, more ? 4 : 5)
  const room = 284 / (shown.length + (more ? 1 : 0)) - 5
  return shown
    .filter(
      (entry) =>
        entry.file === file &&
        entry.title &&
        !entry.short &&
        labelWidth(entry.title) > room,
    )
    .map(({ index, title }) => ({
      index,
      message: `"${title}" is cut in the bottom bar of a small phone`,
      fix: `Add a shorter word for that bar: menu: { …, shortTitle: '…' } (Dashboard → Home, «تأمین‌کنندگان» → «تأمین»).`,
    }))
}
