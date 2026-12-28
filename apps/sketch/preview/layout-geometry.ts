export type GeometryCheck =
  | 'header-alignment'
  | 'edge-inset'
  | 'toolbar-icons'
  | 'word-break'
  | 'button-wrap'
  | 'header-lines'
  | 'clipped'
  | 'chart-labels'
  | 'page-overflow'
  | 'card-action'
  | 'card-blank'
  | 'names-cut'
  | 'placeholder-cut'

export interface GeometryElement {
  tag: string
  text: string
  // child-index path from <body>, stable until the DOM changes
  path: number[]
  // resolveNode of the preview's selector; null outside a demo or for library-only nodes
  source: { file: string; line: number; col: number; component: string } | null
}

export interface GeometryFinding {
  check: GeometryCheck
  severity: 'error' | 'info'
  // "file:line: " prefix when source is known, so introducedErrors and the Edit-budget repair exemption match it
  message: string
  element: GeometryElement
}

export interface GeometryMeasurement {
  check: GeometryCheck
  label: string
  value: number
}

export interface GeometryResult {
  findings: GeometryFinding[]
  measurements: GeometryMeasurement[]
}

// Self-contained like inspectPreviewContent: Playwright serializes it into the page.
// Thresholds were calibrated on real panel pages; SEAM: recalibrate them on pages built with your design system.
export async function inspectLayoutGeometry(): Promise<GeometryResult> {
  const T = {
    headerDelta: 4,
    minInset: 10,
    toolbarSpread: 2,
    toolbarHeight: 8,
    maxHeaderLines: 2,
    clip: 1,
    overflow: 1,
    cardAction: 4,
    cardActionInset: 8,
    cardBlank: 80,
    cutNames: 3,
  }
  const panel = document.querySelector('[data-mini-panel]')
  const content: Element =
    (panel ? panel.querySelector('main') : document.querySelector('main')) ??
    document.body
  const findings: {
    check: GeometryCheck
    severity: 'error' | 'info'
    message: string
    el: Element
  }[] = []
  const measurements: GeometryMeasurement[] = []
  const fail = (
    check: GeometryCheck,
    message: string,
    el: Element,
    severity: 'error' | 'info' = 'error',
  ) => findings.push({ check, severity, message, el })
  const measure = (check: GeometryCheck, label: string, value: number) =>
    measurements.push({ check, label, value: Math.round(value * 10) / 10 })
  const px = (value: number) => `${Math.round(value * 10) / 10}px`
  const visible = (element: Element) => {
    const rect = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== 'hidden' &&
      style.display !== 'none'
    )
  }
  const label = (element: Element, max = 40) =>
    (element.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
  const textNodes = (element: Element) => {
    const nodes: Text[] = []
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      if (
        node.textContent?.trim() &&
        node.parentElement &&
        visible(node.parentElement)
      )
        nodes.push(node as Text)
    return nodes
  }
  // Distinct line boxes: rects of one wrapped word differ in top by about a line height,
  // while bidi runs inside one line differ by far less.
  const lineCount = (rects: DOMRect[]) => {
    const sorted = rects
      .filter((r) => r.width > 0 && r.height > 0)
      .sort((a, b) => a.top - b.top)
    const tops: number[] = []
    for (const rect of sorted)
      if (!tops.length || rect.top - tops[tops.length - 1]! > rect.height * 0.5)
        tops.push(rect.top)
    return tops.length
  }
  const textRects = (element: Element) =>
    textNodes(element).flatMap((node) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      return [...range.getClientRects()]
    })
  const surfaceFill = (element: Element) => {
    const color = getComputedStyle(element).backgroundColor
    return color === 'rgba(0, 0, 0, 0)' || color === 'transparent'
      ? null
      : color
  }
  const effectiveFill = (element: Element | null) => {
    for (let current = element; current; current = current.parentElement) {
      const fill = surfaceFill(current)
      if (fill) return fill
    }
    return null
  }
  const controlSelector =
    '[data-slot="field"], [data-slot="input"], [data-slot="input-group"], [data-slot="select-trigger"], [data-slot="toggle-group"], button'
  const fieldSelector =
    '[data-slot="field"], [data-slot="input"], [data-slot="input-group"], [data-slot="select-trigger"], [data-slot="toggle-group"]'
  const isRow = (element: Element) => {
    const style = getComputedStyle(element)
    return (
      style.display.includes('flex') && style.flexDirection.startsWith('row')
    )
  }
  const pathOf = (element: Element) => {
    const path: number[] = []
    for (
      let current: Element | null = element;
      current && current !== document.body;
    ) {
      const parent: Element | null = current.parentElement
      if (!parent) break
      path.unshift([...parent.children].indexOf(current))
      current = parent
    }
    return path
  }

  const ancestors = (element: Element, stop: Element, self = false) => {
    const found: Element[] =
      self && getComputedStyle(element).overflowX !== 'visible' ? [element] : []
    for (
      let current = element.parentElement;
      current && current !== stop;
      current = current.parentElement
    )
      if (getComputedStyle(current).overflowX !== 'visible') found.push(current)
    return found
  }
  // MainLayout's header (palette, theme toggle) is the frame's, not the demo's: never measured.
  const inFrameHeader = (element: Element) =>
    element.closest('[data-slot="main-header"]') !== null
  const headings = [
    ...content.querySelectorAll(
      'h1, h2, h3, h4, h5, h6, [data-slot="card-title"]',
    ),
  ].filter((heading) => visible(heading) && !inFrameHeader(heading))
  const sideOf = (element: Element) =>
    getComputedStyle(element).direction === 'rtl' ? 'right' : 'left'

  for (const heading of headings) {
    const title = label(heading)
    // header-alignment: the title and each control in the same flex row share a centre line.
    let item: Element = heading
    for (
      let depth = 0;
      depth < 4 && item.parentElement && item.parentElement !== content;
      depth++
    ) {
      const row = item.parentElement
      if (!isRow(row)) {
        item = row
        continue
      }
      const controls = [...row.children]
        .filter((child) => child !== item)
        .flatMap((child) => [
          ...(child.matches(controlSelector) ? [child] : []),
          ...child.querySelectorAll(controlSelector),
        ])
        .filter(
          (control, _i, all) =>
            visible(control) &&
            !inFrameHeader(control) &&
            !all.some((other) => other !== control && other.contains(control)),
        )
      if (!controls.length) {
        item = row
        continue
      }
      const inHeader = row.matches('article > header')
      const headingBox = heading.getBoundingClientRect()
      const itemBox = item.getBoundingClientRect()
      // A description under the title makes the stack, not the heading, the thing a control centres against.
      const box =
        !inHeader && itemBox.height > headingBox.height + 2
          ? itemBox
          : headingBox
      // Real panel pages put 31px buttons beside a 42px H4 (5.6px off), so only fields are errors.
      const worst: Record<
        'field' | 'button',
        { delta: number; control: Element } | undefined
      > = {
        field: undefined,
        button: undefined,
      }
      for (const control of controls) {
        const controlBox = control.getBoundingClientRect()
        if (controlBox.top >= box.bottom || controlBox.bottom <= box.top)
          continue
        const delta = Math.abs(
          box.top + box.height / 2 - (controlBox.top + controlBox.height / 2),
        )
        const kind = control.matches(fieldSelector) ? 'field' : 'button'
        measure('header-alignment', `${kind}: ${title}`, delta)
        if (!worst[kind] || delta > worst[kind].delta)
          worst[kind] = { delta, control }
      }
      for (const kind of ['field', 'button'] as const) {
        const found = worst[kind]
        if (!found || found.delta <= T.headerDelta) continue
        const controlBox = found.control.getBoundingClientRect()
        fail(
          'header-alignment',
          `«${title}» and its ${kind === 'field' ? 'select or input' : 'button'} are not centred: ${px(found.delta)} apart (control ${px(controlBox.height)} high, title ${px(box.height)}). Put the control straight in PageLayout's or TabLayout's actions with its default size (h-8, size="sm" for a Button), with no wrapper, margin or custom height.`,
          found.control,
          kind === 'field' ? 'error' : 'info',
        )
      }
      break
    }

    // edge-inset: the title does not touch the visible edge of the surface it sits on.
    const range = document.createRange()
    const textNode = textNodes(heading)[0]
    if (!textNode) continue
    range.selectNodeContents(textNode)
    const text = range.getBoundingClientRect()
    const side = sideOf(heading)
    let surface: Element = content
    for (
      let current = heading.parentElement;
      current && current !== content;
      current = current.parentElement
    ) {
      const style = getComputedStyle(current)
      const border = parseFloat(
        side === 'right' ? style.borderRightWidth : style.borderLeftWidth,
      )
      const fill = surfaceFill(current)
      if (
        border > 0 ||
        (fill && fill !== effectiveFill(current.parentElement))
      ) {
        surface = current
        break
      }
    }
    const edge = surface.getBoundingClientRect()
    const inset =
      side === 'right' ? edge.right - text.right : text.left - edge.left
    measure('edge-inset', title, inset)
    if (inset < T.minInset)
      fail(
        'edge-inset',
        `«${title}» touches the edge of its card: inset ${px(inset)}, the panel uses 16px (24px for a page title). Put the title in a Card's CardHeader (or CardContent) and keep their padding; never p-0 on the card that holds a title.`,
        heading,
      )
  }

  // toolbar-icons: icon Buttons above a table, in one row, share a centre line and a size.
  for (const container of content.querySelectorAll(
    '[data-slot="table-container"]',
  )) {
    const paper = container.closest(
      '[data-slot="data-table"], [data-slot="card"]',
    )
    if (!paper || !visible(container)) continue
    const top = container.getBoundingClientRect().top
    // Icon buttons: a Button with no text of its own.
    const buttons = [...paper.querySelectorAll('[data-slot="button"]')].filter(
      (button) =>
        visible(button) &&
        !button.textContent?.trim() &&
        !container.contains(button) &&
        button.getBoundingClientRect().bottom <= top + 1,
    )
    const rows: Element[][] = []
    for (const button of buttons.sort(
      (a, b) =>
        a.getBoundingClientRect().top +
        a.getBoundingClientRect().height / 2 -
        (b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2),
    )) {
      const box = button.getBoundingClientRect()
      const row = rows.find((group) => {
        const first = group[0]!.getBoundingClientRect()
        return (
          Math.abs(first.top + first.height / 2 - (box.top + box.height / 2)) <
          20
        )
      })
      if (row) row.push(button)
      else rows.push([button])
    }
    for (const row of rows) {
      if (row.length < 2) continue
      const boxes = row.map((button) => button.getBoundingClientRect())
      const centres = boxes.map((box) => box.top + box.height / 2)
      const middle = [...centres].sort((a, b) => a - b)[
        Math.floor(centres.length / 2)
      ]!
      const spread = Math.max(...centres) - Math.min(...centres)
      const heights =
        Math.max(...boxes.map((box) => box.height)) -
        Math.min(...boxes.map((box) => box.height))
      measure('toolbar-icons', 'centre spread', spread)
      measure('toolbar-icons', 'height difference', heights)
      const odd =
        row[
          centres.findIndex(
            (c) =>
              Math.abs(c - middle) ===
              Math.max(...centres.map((x) => Math.abs(x - middle))),
          )
        ]!
      if (spread > T.toolbarSpread || heights > T.toolbarHeight)
        fail(
          'toolbar-icons',
          `Toolbar icons are misaligned: centres ${px(spread)} apart, heights differ by ${px(heights)}. Put custom icons in the DataTableToolbar's children as Button size="icon-sm" variant="outline", like DataTableViewOptions.`,
          odd,
        )
    }
  }

  // word-break, button-wrap, header-lines
  // A Button rendered as a link keeps data-slot="button".
  for (const element of content.querySelectorAll(
    'th, button, [data-slot="button"]',
  )) {
    if (!visible(element)) continue
    const isHeader = element.tagName === 'TH'
    const rects = textRects(element)
    if (!rects.length) continue
    const name = label(element)
    let broken: string | undefined
    for (const node of textNodes(element)) {
      for (const match of (node.textContent ?? '').matchAll(/\S+/g)) {
        const range = document.createRange()
        range.setStart(node, match.index!)
        range.setEnd(node, match.index! + match[0].length)
        if (lineCount([...range.getClientRects()]) > 1) broken ??= match[0]
      }
    }
    const lines = lineCount(rects)
    measure(isHeader ? 'header-lines' : 'button-wrap', name, lines)
    if (broken) {
      fail(
        'word-break',
        isHeader
          ? `Table header «${name}» breaks inside the word «${broken}». Give the column a wider size in its column definition: { accessorKey, header, size, minSize }.`
          : `«${broken}» breaks inside the word in button «${name}». Give the actions column ({ id: 'actions', size, minSize }) room for the button, or use an icon button with a Tooltip.`,
        element,
      )
      continue
    }
    if (isHeader && lines > T.maxHeaderLines)
      fail(
        'header-lines',
        `Table header «${name}» takes ${lines} lines; at most ${T.maxHeaderLines} are allowed. Give the column a wider size in its column definition: { accessorKey, header, size, minSize }.`,
        element,
      )
    if (!isHeader && lines > 1)
      fail(
        'button-wrap',
        `Button «${name}» wraps onto ${lines} lines; button labels never wrap. Widen its column ({ id: 'actions', size, minSize }) or use an icon button with a Tooltip.`,
        element,
      )
  }

  // clipped: a button, chip or text leaf pushed past a clipping ancestor inside its cell.
  for (const cell of content.querySelectorAll('td, th')) {
    if (!visible(cell)) continue
    const candidates = [
      ...cell.querySelectorAll(
        'button, [data-slot="button"], [data-slot="badge"]',
      ),
      ...[...cell.querySelectorAll('*')].filter(
        (leaf) =>
          leaf.children.length === 0 &&
          leaf.textContent?.trim() &&
          getComputedStyle(leaf).textOverflow !== 'ellipsis',
      ),
    ]
    for (const candidate of new Set(candidates)) {
      if (!visible(candidate)) continue
      const box = candidate.getBoundingClientRect()
      let clipper: Element | null = null
      let past = 0
      for (
        let current: Element | null = candidate.parentElement;
        current;
        current = current.parentElement
      ) {
        if (getComputedStyle(current).overflowX !== 'visible') {
          const edge = current.getBoundingClientRect()
          const overshoot = Math.max(
            box.right - edge.right,
            edge.left - box.left,
          )
          if (overshoot > T.clip) {
            clipper = current
            past = overshoot
            break
          }
        }
        if (current === cell) break
      }
      if (
        candidate.matches('button, [data-slot="button"]') &&
        candidate.scrollWidth > candidate.clientWidth + T.clip
      ) {
        clipper ??= candidate
        past = Math.max(past, candidate.scrollWidth - candidate.clientWidth)
      }
      measure('clipped', label(candidate, 20), past)
      if (clipper)
        fail(
          'clipped',
          `«${label(candidate)}» is cut off by its cell: ${px(box.width)} wide in a ${px(clipper.getBoundingClientRect().width)} box, ${px(past)} clipped. Give the column a size and minSize wide enough in its column definition ({ id: 'actions', size, minSize } for the actions column).`,
          candidate,
        )
    }
  }

  // chart-labels: tick labels of one axis overlapping each other or cut by the svg or a clipping ancestor.
  const chartName = (chart: Element) => {
    for (let current = chart.parentElement; current && current !== content;) {
      const title = current.querySelector(
        'h1, h2, h3, h4, h5, h6, [data-slot="card-title"]',
      )
      if (title && !title.contains(chart)) return label(title, 40)
      current = current.parentElement
    }
    return 'chart'
  }
  const slack = 2
  for (const chart of content.querySelectorAll('.ts-chart-host')) {
    const svg = chart.querySelector('svg.ts-chart')
    if (!svg || !visible(chart)) continue
    const name = chartName(chart)
    const bounds = ancestors(svg, content, true).map((element) =>
      element.getBoundingClientRect(),
    )
    for (const [axis, selector] of [
      ['y', '.ts-chart__axes text[data-ts-key^="y-tick-label:"]'],
      ['x', '.ts-chart__axes text[data-ts-key^="x-tick-label:"]'],
    ] as const) {
      const ticks = [...chart.querySelectorAll(selector)]
        .filter(visible)
        .map((tick) => ({ tick, box: tick.getBoundingClientRect() }))
      let worst = 0
      let pair: [string, string] | undefined
      for (const [i, a] of ticks.entries())
        for (const b of ticks.slice(i + 1)) {
          const across =
            Math.min(a.box.right, b.box.right) -
            Math.max(a.box.left, b.box.left)
          const down =
            Math.min(a.box.bottom, b.box.bottom) -
            Math.max(a.box.top, b.box.top)
          if (across > slack && down > slack && across * down > worst) {
            worst = across * down
            pair = [label(a.tick, 20), label(b.tick, 20)]
          }
        }
      measure('chart-labels', `${name} ${axis} overlap`, worst)
      const fix =
        axis === 'y'
          ? 'give the chart a wider left margin, show fewer ticks (scales.y.axis.ticks.count), or shorten the tick text (scales.y.axis.ticks.format, for example thousands)'
          : 'show fewer ticks (scales.x.axis.ticks), shorten the tick text (scales.x.axis.ticks.format), or rotate the labels (scales.x.axis.tickLabels.rotate)'
      if (pair)
        fail(
          'chart-labels',
          `Chart «${name}»: ${axis.toUpperCase()}-axis labels overlap each other («${pair[0]}» and «${pair[1]}»). ${fix[0]!.toUpperCase()}${fix.slice(1)}.`,
          svg,
        )
      let cut = 0
      let cutLabel = ''
      for (const { tick, box } of ticks)
        for (const edge of bounds) {
          const past = Math.max(
            box.right - edge.right,
            edge.left - box.left,
            box.bottom - edge.bottom,
            edge.top - box.top,
          )
          if (past > cut) {
            cut = past
            cutLabel = label(tick, 20)
          }
        }
      measure('chart-labels', `${name} ${axis} clip`, cut)
      if (cut > slack)
        fail(
          'chart-labels',
          `Chart «${name}»: the ${axis.toUpperCase()}-axis label «${cutLabel}» is cut off by ${px(cut)} at the chart edge. ${axis === 'y' ? 'Increase margin.left (about ' + px(cut) + ' more) or shorten the tick text (scales.y.axis.ticks.format)' : 'Rotate the labels (scales.x.axis.tickLabels.rotate) with extra bottom margin, or shorten the tick text'}.`,
          svg,
        )
    }
  }

  // page-overflow: sideways scroll of the page or of the main area.
  const root = document.documentElement
  const pageOver = root.scrollWidth - innerWidth
  const mainOver = content.scrollWidth - content.clientWidth
  measure('page-overflow', 'page', pageOver)
  measure('page-overflow', 'main', mainOver)
  if (pageOver > T.overflow || mainOver > T.overflow) {
    let widest: Element = content
    let widestBy = 0
    for (const element of content.querySelectorAll('*')) {
      if (!visible(element)) continue
      let clipped = false
      for (
        let current = element.parentElement;
        current && current !== content && !clipped;
        current = current.parentElement
      )
        clipped = getComputedStyle(current).overflowX !== 'visible'
      if (clipped) continue
      const box = element.getBoundingClientRect()
      const by = Math.max(box.right - innerWidth, -box.left)
      if (by > widestBy) {
        widestBy = by
        widest = element
      }
    }
    fail(
      'page-overflow',
      `The page scrolls sideways by ${px(Math.max(pageOver, mainOver))}; the widest element is <${widest.tagName.toLowerCase()}> «${label(widest, 30)}». Wrap it so it fits the page width (flex-wrap, a grid with responsive columns such as sm:grid-cols-2, min-w-0 instead of a fixed width); only a table scrolls inside its own container.`,
      widest,
    )
  }

  // card-action, card-blank: what a card's header and its stretched body show at once.
  for (const card of content.querySelectorAll('[data-slot="card"]')) {
    if (!visible(card)) continue
    const heading = card.querySelector('[data-slot="card-title"]')
    const name = heading ? label(heading) : label(card, 20)
    const control = card.querySelector(
      '[data-slot="card-action"] a, [data-slot="card-action"] button',
    )
    if (heading && control && visible(control)) {
      const title = heading.getBoundingClientRect()
      const box = control.getBoundingClientRect()
      const delta = Math.abs(
        box.top + box.height / 2 - (title.top + title.height / 2),
      )
      // Below the title, as on a narrow card: another row, not a crooked one.
      if (box.top < title.bottom) {
        // A link without a fill shows only its words: they, not its padding, end at the card's edge.
        const header = control.closest('[data-slot="card-header"]') ?? card
        const edge = header.getBoundingClientRect()
        const inner = getComputedStyle(header)
        const shown = [
          ...textRects(control),
          ...[...control.querySelectorAll('svg')].map((icon) =>
            icon.getBoundingClientRect(),
          ),
        ]
        const inset =
          surfaceFill(control) ||
          parseFloat(getComputedStyle(control).borderTopWidth)
            ? 0
            : sideOf(card) === 'right'
              ? Math.min(...shown.map((rect) => rect.left)) -
                edge.left -
                parseFloat(inner.paddingLeft)
              : edge.right -
                parseFloat(inner.paddingRight) -
                Math.max(...shown.map((rect) => rect.right))
        measure('card-action', name, delta)
        measure('card-action', `${name} edge`, inset)
        if (delta > T.cardAction || inset > T.cardActionInset)
          fail(
            'card-action',
            `The link «${label(control)}» is ${px(delta)} off the line of its card title «${name}», and ends ${px(inset)} inside the card's edge. Give it className={buttonVariants({ variant: 'link', size: 'sm', className: '-my-0.5 h-6 px-0!' })}.`,
            control,
          )
      }
    }
    // Images, charts and inputs fill a card without any text.
    const parts = [...card.querySelectorAll('*')].filter(
      (part) => (!part.children.length || part.matches('svg')) && visible(part),
    )
    if (!parts.length) continue
    const blank =
      card.getBoundingClientRect().bottom -
      parseFloat(getComputedStyle(card).paddingBottom) -
      Math.max(...parts.map((part) => part.getBoundingClientRect().bottom))
    measure('card-blank', name, blank)
    if (blank > T.cardBlank)
      fail(
        'card-blank',
        `The card «${name}» ends in ${px(blank)} of blank space, because the card beside it is taller. Give it more to show, stack two shorter cards beside the tall one, or put items-start on the grid.`,
        card,
      )
  }

  // names-cut: the linked name of row after row ends in «…», while the table has other columns to shrink.
  for (const table of content.querySelectorAll('table')) {
    const cut = new Map<number, Element[]>()
    for (const cell of table.querySelectorAll('tbody td')) {
      const link = cell.querySelector('a')
      if (!link || !visible(link)) continue
      const hidden = [link, ...link.querySelectorAll('*'), link.parentElement!]
        .filter((part) => getComputedStyle(part).textOverflow === 'ellipsis')
        .some((part) => part.scrollWidth > part.clientWidth + T.clip)
      const column = (cell as HTMLTableCellElement).cellIndex
      if (hidden) cut.set(column, [...(cut.get(column) ?? []), link])
    }
    for (const links of cut.values()) {
      measure('names-cut', label(links[0]!), links.length)
      if (links.length >= T.cutNames)
        fail(
          'names-cut',
          `${links.length} names in one column are cut («${label(links[0]!)}»). Give the name more room: a larger max-w-* on its Truncate, one column fewer, or a second line for the rest.`,
          links[0]!,
        )
    }
  }

  // placeholder-cut: a search box narrower than its own hint.
  for (const input of content.querySelectorAll<HTMLInputElement>(
    'input[placeholder]',
  )) {
    if (!visible(input) || input.value) continue
    const style = getComputedStyle(input)
    const pen = document.createElement('canvas').getContext('2d')
    if (!pen) continue
    pen.font = style.font
    const past =
      pen.measureText(input.placeholder).width -
      (input.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight))
    measure('placeholder-cut', input.placeholder, past)
    if (past > slack)
      fail(
        'placeholder-cut',
        `The placeholder «${input.placeholder}» is cut by ${px(past)}. Shorten it to what is searched (.meta({ placeholder }) in schemas.ts).`,
        input,
      )
  }

  // Source locations: the preview's own resolver, when this page is a demo.
  type Resolve = {
    resolveNode(node: Node | null): { loc: GeometryElement['source'] } | null
  }
  let resolver: Resolve | undefined
  try {
    if (!location.pathname.startsWith('/demo/')) throw new Error('not a demo')
    // new Function keeps a bundler or test transform from rewriting the import.
    resolver = (await new Function('path', 'return import(path)')(
      '/selector/resolve.ts',
    )) as Resolve
  } catch {
    resolver = undefined
  }
  return {
    measurements,
    findings: findings.map(({ check, severity, message, el }) => {
      const source = resolver?.resolveNode(el)?.loc ?? null
      return {
        check,
        severity,
        message: source ? `${source.file}:${source.line}: ${message}` : message,
        element: {
          tag: el.tagName.toLowerCase(),
          text: label(el),
          path: pathOf(el),
          source: source && {
            file: source.file,
            line: source.line,
            col: source.col,
            component: source.component,
          },
        },
      }
    }),
  }
}
