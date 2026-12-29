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
  // Skip `as const` followed by another declaration (`as const\nexport const X = {`), which
  // previously matched `const export` and flagged every chart file that had an `export`.
  for (const match of text.matchAll(
    /(?<!\bas\s)\bconst\s+(\w+)(?:\s*:\s*[^=;]+)?\s*=\s*(?=\{)/g,
  )) {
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

/** Named badge colour records (`const X = { status: 'success', … }`), for `duplicateChartColors`. */
export function namedBadgeColors(
  sources: Map<string, string>,
): Map<string, ColorMap> {
  const out = new Map<string, ColorMap>()
  for (const text of sources.values())
    for (const { name, colors } of colorMaps(text, BADGE_COLOR))
      out.set(name, colors)
  return out
}

function firstDuplicateColor(
  colors: ColorMap,
  normalize: (value: string) => string,
): [string, string, string] | undefined {
  const seen = new Map<string, string>()
  for (const [key, raw] of colors) {
    const token = normalize(raw)
    const prev = seen.get(token)
    if (prev) return [prev, key, token]
    seen.set(token, key)
  }
  return undefined
}

/** Two different statuses assigned the exact same colour token in a donut or chart map. */
export function duplicateChartColors(
  text: string,
  namedBadges: Map<string, ColorMap>,
): VisualHit[] {
  const hits: VisualHit[] = []
  if (text.includes('var(--')) {
    for (const { name, index, colors } of colorMaps(
      text,
      /^var\(--[\w-]+\)$/,
    )) {
      const dup = firstDuplicateColor(colors, (v) =>
        v.replace('--color-', '--'),
      )
      if (!dup) continue
      const [first, second, token] = dup
      hits.push({
        index,
        message: `${name} gives both "${first}" and "${second}" ${token}: two statuses share one colour in the chart`,
        fix: `Give "${first}" and "${second}" distinct colour tokens (distinct --chart-N tokens, or muted-foreground).`,
      })
    }
  }
  if (/\b(?:radialArc|defineChart)\(/.test(text) || /<Chart\b/.test(text)) {
    const nonImport = text.replace(
      /^import\b[\s\S]*?from\s+['"][^'"]+['"]/gm,
      (m) => m.replace(/[^\n]/g, ' '),
    )
    const imported = new Map<string, string[]>()
    for (const stmt of text.matchAll(
      /^import\b\s*(?:type\s+)?\{([^}]*)\}\s*from\s+['"][^'"]+['"]/gm,
    )) {
      for (const part of stmt[1]!.split(',')) {
        const [exported, local = exported] = part.trim().split(/\s+as\s+/)
        if (!exported || !local || !namedBadges.has(exported)) continue
        const bindings = imported.get(exported) ?? []
        bindings.push(local)
        imported.set(exported, bindings)
      }
    }
    const localMaps = new Set(
      colorMaps(text, BADGE_COLOR).map(({ name }) => name),
    )
    for (const [name, colors] of namedBadges) {
      const bindings = [...(imported.get(name) ?? [])]
      if (localMaps.has(name)) bindings.push(name)
      const ref = bindings
        .map((binding) => new RegExp(`\\b${binding}\\b`).exec(nonImport))
        .find(Boolean)
      if (!ref) continue
      const dup = firstDuplicateColor(colors, (v) => v)
      if (!dup) continue
      const [first, second, token] = dup
      hits.push({
        index: ref.index,
        message: `${name} gives both "${first}" and "${second}" "${token}", so two statuses share one colour in this chart`,
        fix: `Give "${first}" and "${second}" distinct colours in ${name}, or map one to a distinct token (e.g. var(--chart-3) or var(--muted-foreground)) in the chart.`,
      })
    }
  }
  return hits
}

/** A FormDialog whose child form renders a second Cancel button alongside FormDialog's built-in one. */
export function dialogDuplicateCancel(
  text: string,
  sources?: Map<string, string>,
): VisualHit[] {
  if (!text.includes('<FormDialog')) return []
  const hits: VisualHit[] = []
  const cancelBtn = /<Button\b[^>]*>\s*(?:Cancel|انصراف)\s*<\/Button>/i
  for (const open of text.matchAll(/<FormDialog\b/g)) {
    const tagEnd = text.indexOf('>', open.index)
    if (tagEnd === -1 || text[tagEnd - 1] === '/') continue
    const closeIdx = text.indexOf('</FormDialog>', tagEnd + 1)
    const bodyStart = tagEnd + 1
    const body = text.slice(bodyStart, closeIdx === -1 ? undefined : closeIdx)

    const onCancel = /\bonCancel\s*=/.exec(body)
    if (onCancel) {
      hits.push({
        index: bodyStart + onCancel.index,
        message:
          'FormDialog already renders its own Cancel button: passing onCancel creates a duplicate Cancel button',
        fix: 'Omit onCancel inside <FormDialog>; only pass onCancel when rendering the form on a standalone page.',
      })
      continue
    }

    const directCancel =
      /<(?:DialogClose|DrawerClose)\b/.exec(body) ?? cancelBtn.exec(body)
    if (directCancel) {
      hits.push({
        index: bodyStart + directCancel.index,
        message:
          'FormDialog already renders its own Cancel button: rendering another Cancel button inside it duplicates it',
        fix: 'Remove the extra Cancel button inside <FormDialog> and keep only <FormActions><form.SubmitButton /></FormActions>.',
      })
      continue
    }

    if (!sources) continue
    for (const child of body.matchAll(/<([A-Z]\w*Form)\b/g)) {
      const compName = child[1]!
      const decl = new RegExp(`\\b(?:function|const)\\s+${compName}\\b`)
      const formSrc = [...sources.values()].find((src) => decl.test(src))
      if (formSrc && cancelBtn.test(formSrc) && !/\bonCancel\b/.test(formSrc)) {
        hits.push({
          index: bodyStart + child.index,
          message: `${compName} renders its own Cancel button, which duplicates FormDialog's built-in Cancel button`,
          fix: `Gate the Cancel button in ${compName} behind an optional onCancel prop ({onCancel && <Button ...>Cancel</Button>}) and omit onCancel inside <FormDialog>.`,
        })
        break
      }
    }
  }
  return hits
}

/** A table with >6 data columns and no default `columnVisibility` can clip behind sticky actions at 1440px. */
export function wideTables(
  file: string,
  text: string,
  sources: Map<string, string>,
): VisualHit[] {
  if (!/\bcolumns\s*\(\s*\[/.test(text)) return []
  const modMatch = /(?:^|\/)modules\/[^/]+\//.exec(file)
  const modPrefix = modMatch
    ? file.slice(0, modMatch.index + modMatch[0].length)
    : undefined
  const hasVisibility =
    /\bcolumnVisibility\b/.test(text) ||
    [...sources].some(
      ([path, src]) =>
        (modPrefix ? path.startsWith(modPrefix) : path === file) &&
        /\bcolumnVisibility\b/.test(src),
    )
  if (hasVisibility) return []

  const hits: VisualHit[] = []
  for (const match of text.matchAll(/\bcolumns\s*\(\s*\[/g)) {
    const open = match.index + match[0].length - 1
    const body = text.slice(open + 1, closing(text, open))
    if (/\bhideBelow\s*:/.test(body)) continue
    let count = [...body.matchAll(/\baccessor\s*\(/g)].length
    for (const disp of body.matchAll(/\bdisplay\s*\(\s*(?=\{)/g)) {
      const brace = disp.index + disp[0].length
      const opts = body.slice(brace, closing(body, brace) + 1)
      if (!/\bid\s*:\s*['"](?:select|actions)['"]/.test(opts)) count++
    }
    if (count > 6) {
      hits.push({
        index: match.index,
        message: `table defines ${count} data columns without default hidden columns: at 1440px the last column can clip behind sticky actions`,
        fix: "Hide low-priority columns by default via initialState: { columnVisibility: { colId: false } } in useAppTable or meta: { hideBelow: 'lg' }, or trim to <= 6 data columns.",
      })
    }
  }
  return hits
}

/** The livelier shade of each badge colour, for the large areas of a chart. */
const CHART_SHADE: Record<string, string> = {
  success: 'var(--chart-2)',
  warning: 'var(--chart-3)',
  info: 'var(--chart-1)',
  destructive: 'var(--chart-5)',
}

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
              ![
                `var(--${badge.get(key)})`,
                CHART_SHADE[badge.get(key)!],
              ].includes(value.replace('--color-', '--')),
          ),
        )
      // Another record with the same keys may agree with the chart.
      if (!wrong.length || wrong.some((keys) => !keys.length)) return []
      const [key, value] = wrong[0]![0]!
      return [
        {
          index,
          message: `${name} gives "${key}" ${value}, but its badge has another colour: one status, two colours`,
          fix: 'Give the status the chart shade of its badge colour: success var(--chart-2), warning var(--chart-3), info var(--chart-1), destructive var(--chart-5), secondary var(--muted-foreground).',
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
    const hasLayout = (dir: string) =>
      ['/__layout', '/route', ''].some((name) => all.has(`${dir}${name}.tsx`))
    // `logs/turns/$id` without a list at `logs/turns`: its list is `logs`, which the breadcrumb links.
    const listAbove = (dir: string) => {
      if (all.has(`${dir}/index.tsx`)) return false
      let above = posix.dirname(dir)
      while (/\/(?!\()[$\w-]+$/.test(above)) {
        if (hasLayout(above) && all.has(`${above}/index.tsx`)) return true
        above = posix.dirname(above)
      }
      return false
    }
    if (own && !hasLayout(section) && !listAbove(section))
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
    if (
      /\w\/\$/.test(path) &&
      parent &&
      /^(?:[Pp]anel|[Rr]oot|[Aa]pp)(?![a-z])/.test(parent)
    )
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

/**
 * Dashboard/summary card grids using `lg:grid-cols-2` or `lg:grid-cols-4`: at 1024px the open
 * sidebar leaves ~768px of content width, so dense cards cramp until `xl`.
 */
export function sidebarGrids(file: string, text: string): VisualHit[] {
  if (/Skeleton/.test(file) || /(?:^|\/)(?:Auth|Login)\//.test(file)) return []
  const isCardPage =
    /(?:Dashboard|Summary|Overview|Detail|Report|Analytics|Stats)/i.test(file)
  const hits: VisualHit[] = []
  for (const { index, 0: tag, 1: tagName, 2: classes } of text.matchAll(
    /<(\w+)\s[^<>]*\bclassName=['"]([^'"]*\bgrid\b[^'"]*)['"][^<>]*>/g,
  )) {
    if (tagName === 'FieldGroup') continue
    const lg4 = /\blg:grid-cols-4\b/.test(classes!)
    const lg2 =
      /\blg:grid-cols-2\b/.test(classes!) && !/\bxl:grid-cols-/.test(classes!)
    if (!lg4 && !lg2) continue
    const snippet = text.slice(index + tag.length, index + tag.length + 400)
    const hasCardChild =
      /<(?:Card|\w*(?:Stat|Kpi|KPI|Metric|Chart|Summary)\w*)\b/.test(snippet)
    if (!isCardPage && !hasCardChild) continue
    hits.push(
      lg4
        ? {
            index,
            message:
              'lg:grid-cols-4 cramps 4 cards into ~768px at 1024px while the sidebar is open',
            fix: 'Use sm:grid-cols-2 xl:grid-cols-4 so KPI cards stay 2-up at 1024px and expand to 4-up at xl.',
          }
        : {
            index,
            message:
              'lg:grid-cols-2 puts 2 dense cards side by side in ~768px at 1024px while the sidebar is open',
            fix: 'Use xl:grid-cols-2 so dense dashboard/summary cards stack at 1024px and go side by side at xl.',
          },
    )
  }
  return hits
}

/** Walks back from a closing `)` to find the callee identifier right before its matching `(`. */
function calleeBeforeParen(
  text: string,
  closeIndex: number,
): string | undefined {
  let depth = 0
  for (let i = closeIndex; i >= 0; i--) {
    const ch = text[i]
    if (ch === ')') depth++
    else if (ch === '(') {
      depth--
      if (depth === 0) {
        return /(\b\w+)\s*$/.exec(text.slice(0, i))?.[1]
      }
    }
  }
  return undefined
}

const ARRAY_METHODS =
  /^(?:toSorted|sort|filter|map|flatMap|flat|reverse|toReversed|concat|entries|keys|values|from|of)$/

/**
 * Grouping dates by Gregorian month (`.slice(0, 7)` or `.getMonth()`) in a Persian (`fa-IR`)
 * panel's charts, dashboards, or mocks splits Jalali months across two buckets.
 */
export function persianMonthGrouping(file: string, text: string): VisualHit[] {
  const relevant =
    /(?:^|\/)(?:mocks?\/|.*(?:Chart|Dashboard|Report|Analytics|Stats|Overview|Metric))/i.test(
      file,
    ) ||
    /\b(?:defineChart|bar[XY]|line[XY]|area[XY]|radialArc)\(/.test(text) ||
    /<Chart\b/.test(text)
  if (!relevant) return []
  const hits: VisualHit[] = []
  const message =
    'grouping by Gregorian month (.slice(0, 7) / .getMonth()) in a Persian (fa-IR) panel splits Jalali months across buckets'
  const fix =
    "Group by Jalali year-month using Intl.DateTimeFormat('en-u-ca-persian', { year: 'numeric', month: '2-digit' }).format(date)."
  for (const match of text.matchAll(
    /(\b\w+|\))\s*\.slice\(\s*0\s*,\s*7\s*\)/g,
  )) {
    const receiver = match[1]!
    if (receiver === ')') {
      const callee = calleeBeforeParen(text, match.index)
      if (callee && ARRAY_METHODS.test(callee)) continue
    } else if (
      /^(?:data|list|arr|array|series|people|staff|children)$/i.test(
        receiver,
      ) ||
      (/s$/i.test(receiver) && !/(?:ts|millis|expires)$/i.test(receiver))
    ) {
      continue
    }
    hits.push({ index: match.index, message, fix })
  }
  for (const match of text.matchAll(/\.get(?:UTC)?Month\(\s*\)/g)) {
    const window = text.slice(
      Math.max(0, match.index - 80),
      match.index + match[0].length + 80,
    )
    if (/\.get(?:UTC)?Date\(\s*\)/.test(window)) continue
    hits.push({ index: match.index, message, fix })
  }
  return hits
}

/** The fields of a page's form lie bare on the grey canvas: neither the page nor the form has a card around them. */
export function formCards(
  file: string,
  text: string,
  sources: Map<string, string>,
): VisualHit[] {
  if (!/(?:^|\/)Page\.tsx$/.test(file)) return []
  // The first card opens before the first field.
  const carded = (source: string, field: RegExp) => {
    const card = source.search(/<Card\b/)
    return card !== -1 && card < source.search(field)
  }
  const fix =
    'Put the form in a card on the page: <Card><CardContent><XForm /></CardContent></Card> (@bonyad/ui/card). The form itself stays without one, so it also fits a FormDialog.'
  const hits: VisualHit[] = []
  const inline = text.search(/<\w+\.AppField\b/)
  if (inline !== -1 && !carded(text, /<\w+\.AppField\b/))
    hits.push({
      index: inline,
      message: "this page's form fields are not in a card",
      fix,
    })
  for (const { index, 1: name } of text.matchAll(/<(\w+Form)\b/g)) {
    if (carded(text, new RegExp(`<${name}\\b`))) continue
    if (/<FormDialog\b/.test(text.slice(0, index))) continue
    const declared = new RegExp(`\\b(?:function|const)\\s+${name}\\b`)
    const source = [...sources.values()].find((other) => declared.test(other))
    if (
      !source ||
      !/<\w+\.AppField\b/.test(source) ||
      carded(source, /<\w+\.AppField\b/)
    )
      continue
    hits.push({ index, message: `<${name}> is not in a card`, fix })
  }
  return hits
}

/**
 * A page form of its own design: its buttons float outside the card its fields are in, so the page
 * has another button bar than every other form.
 */
export function formFooters(text: string): VisualHit[] {
  const actions = text.search(/<FormActions\b/)
  const field = text.search(/<\w+\.AppField\b/)
  if (actions === -1 || field === -1) return []
  /** How many cards are open at this point. */
  const cards = (end: number) =>
    [...text.slice(0, end).matchAll(/<(\/?)Card\b[^<>]*?(\/?)>/g)].reduce(
      (depth, tag) => depth + (tag[1] ? -1 : tag[2] ? 0 : 1),
      0,
    )
  if (cards(field) < 1 || cards(actions) > 0) return []
  return [
    {
      index: actions,
      message: "the form's buttons are outside the card its fields are in",
      fix: "One form is one card: its sections are <FieldSet><FieldLegend>…</FieldLegend>…</FieldSet> in one <CardContent>, and <FormActions> comes last in it, where it becomes the card's footer.",
    },
  ]
}

/** Fields aligned at the bottom: an error under one of them pushes the others down. */
export function fieldRows(text: string): VisualHit[] {
  const hits: VisualHit[] = []
  for (const open of text.matchAll(
    /<div\b[^<>]*\bclassName=['"][^'"]*\bitems-(?:end|center|baseline)\b[^'"]*['"][^<>]*>/g,
  )) {
    // What this <div> holds, up to its own closing tag.
    let depth = 1
    let end = text.length
    const start = open.index + open[0].length
    for (const tag of text
      .slice(start)
      .matchAll(/<div\b[^<>]*?(\/?)>|<\/div>/g)) {
      if (tag[0] === '</div>') depth--
      else if (!tag[1]) depth++
      if (!depth) {
        end = start + tag.index
        break
      }
    }
    if (!/<field\.\w+[^<>]*\blabel=/.test(text.slice(start, end))) continue
    hits.push({
      index: open.index,
      message:
        'these fields are aligned at the bottom: an error under one of them pushes the others down',
      fix: 'Use <FieldRow> (@bonyad/ravand/form) for fields with a button or text beside them; for fields only, items-start.',
    })
  }
  return hits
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
