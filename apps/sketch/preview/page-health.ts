export interface DataSurfaces {
  tables: number
  tablesWithRows: number
  charts: number
  chartsWithMarks: number
  emptyTexts: number
  kpiEmpty: number
  kpiFilled: number
  loading: boolean
}

// The first screen shows nothing but empty states although the page has tables or charts.
export function emptyDefaultIssue(s: DataSurfaces): string | undefined {
  // One empty table alone is the mock-stub check's case, not a hidden default.
  const kinds = [s.tables, s.charts, s.emptyTexts, s.kpiEmpty].filter(
    Boolean,
  ).length
  if (s.loading || kinds < 2) return undefined
  if (s.tablesWithRows || s.chartsWithMarks || s.kpiFilled) return undefined
  return 'design: the default view is empty: no table rows, no chart data, no KPI values. Widen the default range or filter (for example the last 30 days), or make the mock data cover the default, so the first screen shows data.'
}

export function tableLayoutIssues(
  table: Omit<
    ReturnType<typeof inspectPreviewContent>['tables'][number],
    'view'
  >,
) {
  const errors: string[] = []
  const info: string[] = []
  if (table.hasActions && !table.actionsSticky)
    errors.push(`Actions column in ${table.table} must always be sticky.`)
  if (table.overflowing) {
    const measurement = `Horizontal overflow in ${table.table}: scrollWidth ${table.scrollWidth}px > clientWidth ${table.clientWidth}px + 2px.`
    if (
      (table.hasActions && !table.actionsSticky) ||
      table.opportunities.length
    )
      errors.push(
        `${measurement} ${table.hasActions && !table.actionsSticky ? 'Keep the actions column sticky. ' : ''}${table.opportunities.join('; ')}.`,
      )
    else
      info.push(
        `${measurement} No cheap missed-fit signal; ${table.hasActions ? 'sticky actions preserved' : 'no actions column'}. Review unavoidable overflow.`,
      )
  }
  return { errors, info }
}

// Self-contained so Playwright can serialize this into the page for checks and eval captures.
export function inspectPreviewContent() {
  const panel = document.querySelector('[data-mini-panel]')
  const content = panel ? panel.querySelector('main') : document.body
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
  // MainLayout's <main> starts with its header (sidebar trigger, toolbar): not the page.
  const header = panel ? content?.querySelector(':scope > header') : null
  const text =
    content instanceof HTMLElement
      ? content.innerText
          .replace(header instanceof HTMLElement ? header.innerText : '', '')
          .replace(/\s/g, '')
      : ''
  const controls = content
    ? [...content.querySelectorAll('input, textarea, select, table')].filter(
        visible,
      )
    : []
  let emptyStates = 0
  const containers = [
    ...document.querySelectorAll('[data-slot="table-container"]'),
  ].filter(visible)
  const tables = containers.map((container, index) => {
    const cells = [...container.querySelectorAll('tbody td')].filter(visible)
    const headers = [...container.querySelectorAll('thead tr:first-child th')]
    const rows = [...container.querySelectorAll('tbody tr')].filter(visible)
    const emptyRows = rows.filter((row) =>
      /^(?:موردی برای نمایش نمی باشد|موردی یافت نشد|No records to display|No results found)[.!؟]?$/.test(
        row.textContent?.trim().replace(/\s+/g, ' ') ?? '',
      ),
    )
    emptyStates += emptyRows.length
    const actionsIndex = headers.findIndex(
      (th) =>
        th.textContent?.trim() === 'عملیات' ||
        th.getAttribute('data-index') === 'mrt-row-actions',
    )
    const actions = [...container.querySelectorAll('tr')].flatMap((row) => {
      const cell = row.children[actionsIndex]
      return cell && visible(cell) ? [cell] : []
    })
    const actionsSticky =
      actions.length > 0 &&
      actions.every((cell) => getComputedStyle(cell).position === 'sticky')
    const opportunities: string[] = []
    if (
      cells.some(
        (cell) =>
          (cell.textContent?.trim().length ?? 0) > 32 &&
          ['nowrap', 'pre'].includes(getComputedStyle(cell).whiteSpace),
      )
    )
      opportunities.push('wrap long text')
    const truncatedHeaders = headers.filter(visible).flatMap((header) => {
      const title = header
      return title.scrollWidth > title.clientWidth
        ? [
            `Table header «${title.textContent?.trim()}» is truncated: scrollWidth ${title.scrollWidth}px > clientWidth ${title.clientWidth}px. A header may wrap at word boundaries to at most 2 lines and never inside a word; give the column a wider size if it needs 3 or more lines.`,
          ]
        : []
    })
    const paddings = cells
      .map((cell) => parseFloat(getComputedStyle(cell).paddingTop))
      .sort((a, b) => a - b)
    if (paddings.length && paddings[Math.floor(paddings.length / 2)] > 8)
      opportunities.push(
        'use compact density (cell vertical padding at most 8px)',
      )
    return {
      view: {
        headers: headers.filter(visible).map((header) => {
          const title = header
          return {
            text: title.textContent?.trim() ?? '',
            cut: title.scrollWidth > title.clientWidth,
          }
        }),
        rows: rows.length - emptyRows.length,
        horizontalScroll: container.scrollWidth > container.clientWidth,
      },
      rows: rows.length - emptyRows.length,
      columns: headers.filter(visible).length,
      table:
        container.id ||
        container.getAttribute('aria-label') ||
        `table ${index + 1} (${headers.map((th) => th.textContent?.trim()).join(', ')})`,
      clientWidth: container.clientWidth,
      scrollWidth: container.scrollWidth,
      overflowing: container.scrollWidth > container.clientWidth + 2,
      hasActions: actionsIndex >= 0,
      actionsSticky,
      opportunities,
      truncatedHeaders,
    }
  })
  const frameIssues: string[] = tables.flatMap(
    (table) => table.truncatedHeaders,
  )
  const prominentNumber = (card: Element) =>
    [...card.querySelectorAll('*')].find(
      (element) =>
        visible(element) &&
        parseFloat(getComputedStyle(element).fontSize) >= 24 &&
        /^[\d۰-۹٠-٩+−–—-]/.test(element.textContent?.trim() ?? ''),
    )
  // Stack-based cells also occur inside one Card, without a divided Grid.
  for (const grid of [
    ...(content?.querySelectorAll('.grid') ?? []),
    ...(content?.querySelectorAll('.flex') ?? []),
  ]) {
    if (!visible(grid) || !grid.closest('[data-slot="card"]')) continue
    const cells = [...grid.children].filter(
      (cell) =>
        cell.matches('[data-slot="card"]') ||
        (cell.matches('.flex') && prominentNumber(cell)),
    )
    if (cells.length < 2) continue
    for (const cell of cells)
      if (visible(cell) && /[%٪]/.test(cell.textContent ?? ''))
        frameIssues.push(
          `KPI cell must not show percentages: «${cell.textContent?.trim()}». Use counts and units.`,
        )
  }
  const paperSelector = '[data-slot="card"]'
  const numberCards = [
    ...(content?.querySelectorAll(paperSelector) ?? []),
  ].flatMap((card) => {
    if (!visible(card) || card.querySelector(`${paperSelector}, table, input`))
      return []
    const number = prominentNumber(card)
    const label =
      card.textContent?.replace(number?.textContent ?? '', '').trim() ?? ''
    if (!number || !/\p{L}/u.test(label) || label.length > 180) return []
    // Layout-only wrappers are not extra KPI surfaces.
    let group = card.parentElement
    while (
      group &&
      group !== content &&
      group.children.length === 1 &&
      !group.matches(paperSelector)
    )
      group = group.parentElement
    return group ? [{ card, number, group }] : []
  })
  for (const { card, number, group } of numberCards) {
    if (/[%٪]/.test(card.textContent ?? '')) {
      const issue = `KPI cell must not show percentages: «${card.textContent?.trim()}». Use counts and units.`
      if (!frameIssues.includes(issue)) frameIssues.push(issue)
    }
    const siblings = numberCards.filter(
      (candidate) => candidate.group === group,
    )
    if (siblings.length < 2) continue
    const sharedPaper = group.closest(paperSelector)
    const divided =
      (group.matches('.grid') || getComputedStyle(group).display === 'grid') &&
      siblings.every(({ card }) => {
        const style = getComputedStyle(card)
        return (
          parseFloat(style.borderRadius) === 0 &&
          parseFloat(style.borderTopWidth) > 0
        )
      })
    if (!sharedPaper || !divided)
      frameIssues.push(
        `KPI cell must not use a separate number card: «${card.textContent?.trim()}». Use one shared Paper with a divided grid.`,
      )
    if (card.querySelector('svg.tabler-icon'))
      frameIssues.push(
        `KPI cell must not show icons: «${card.textContent?.trim()}».`,
      )
    const rgb = getComputedStyle(number)
      .color.match(/[\d.]+/g)
      ?.slice(0, 3)
      .map(Number)
    if (rgb?.length === 3 && Math.max(...rgb) - Math.min(...rgb) > 16)
      frameIssues.push(
        `KPI cell must not show coloured numbers: «${card.textContent?.trim()}». Use neutral label, number and unit.`,
      )
  }
  for (const chip of content?.querySelectorAll('[data-slot="badge"]') ?? []) {
    const label = chip.textContent?.trim() ?? ''
    if (visible(chip) && /پوشش[\s‌]*ناقص|داده[\s‌]*ٔ?[\s‌]*تاریخی/u.test(label))
      frameIssues.push(
        `Chip text «${label}» does not belong on the page; say it in the summary instead.`,
      )
  }
  for (const cell of content?.querySelectorAll('td') ?? []) {
    if (!visible(cell)) continue
    const tokens = cell.textContent?.match(/[\p{L}\p{N}_-]+/gu) ?? []
    for (const token of tokens)
      if (/^[a-z][a-z0-9]*(?:[_-][a-z0-9]+)+$/.test(token))
        frameIssues.push(
          `Table cell shows a code «${token}»; show its Persian label.`,
        )
  }
  for (const label of content?.querySelectorAll('.recharts-wrapper text') ??
    []) {
    if (!visible(label)) continue
    const card = label.closest('[data-slot="card"]')
    const bounds = label.getBoundingClientRect()
    const cardBounds = card?.getBoundingClientRect()
    const outside =
      cardBounds &&
      (bounds.left < cardBounds.left - 1 ||
        bounds.right > cardBounds.right + 1 ||
        bounds.top < cardBounds.top - 1 ||
        bounds.bottom > cardBounds.bottom + 1)
    const lines = [...label.querySelectorAll('tspan')]
    const letters =
      lines.length >= 3 &&
      lines.every((line) => [...(line.textContent?.trim() ?? '')].length <= 1)
    if (outside || letters)
      frameIssues.push(
        `Chart label «${label.textContent?.trim()}» is cut or outside its card.`,
      )
  }
  for (const tablist of content?.querySelectorAll('[role="tablist"]') ?? []) {
    if (!visible(tablist)) continue
    const article = tablist.closest('article')
    const tabsRoot = tablist.closest('[data-slot="tabs"]') ?? tablist
    if (tabsRoot.parentElement !== article) continue
    const header = article?.querySelector(':scope > header')
    if (!header) continue
    if (header.querySelector('[data-slot="breadcrumb"]'))
      frameIssues.push('TabLayout header must not render breadcrumbs.')
    if (header.querySelector('[role="alert"]'))
      frameIssues.push('TabLayout header must not render Alert banners.')
    const moduleTitle = tablist.getAttribute('aria-label')
    const title = header.querySelector('h4')
    if (
      moduleTitle &&
      title &&
      title.textContent?.trim() !== moduleTitle.trim()
    )
      frameIssues.push(
        `TabLayout H4 must be the module name «${moduleTitle}», not a page-specific title.`,
      )
  }
  const outsideDialog = (element: Element) =>
    !element.closest(
      '[role="dialog"], [data-slot="sheet-content"], [data-slot="drawer-content"], [data-slot="popover-content"]',
    )
  const emptyText =
    /^(?:داده ای (?:برای نمایش )?وجود ندارد|اطلاعاتی (?:برای نمایش )?وجود ندارد|موردی (?:برای نمایش )?(?:وجود ندارد|یافت نشد|نمی ?باشد)|بدون داده|No data(?: to display)?)[.!؟]?$/
  const dataCharts = [
    ...(content?.querySelectorAll('.recharts-wrapper') ?? []),
  ].filter((element) => visible(element) && outsideDialog(element))
  const dataTables = containers.flatMap((container, index) =>
    outsideDialog(container) ? [tables[index]!] : [],
  )
  let emptyTexts = 0
  let kpiEmpty = 0
  let kpiFilled = 0
  for (const leaf of content?.querySelectorAll('*') ?? []) {
    if (leaf.children.length || !visible(leaf) || !outsideDialog(leaf)) continue
    if (leaf.closest('table, svg, button, [role="tab"]')) continue
    const value = (leaf.textContent ?? '')
      .replace(/\u200c/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
    if (emptyText.test(value)) emptyTexts++
    else if (parseFloat(getComputedStyle(leaf).fontSize) >= 20) {
      if (/^[—–-]$/.test(value)) kpiEmpty++
      else if (/^[\d۰-۹٠-٩]/.test(value)) kpiFilled++
    }
  }
  const surfaces: DataSurfaces = {
    tables: dataTables.length,
    tablesWithRows: dataTables.filter((table) => table.rows > 0).length,
    charts: dataCharts.length,
    chartsWithMarks: dataCharts.filter((chart) =>
      chart.querySelector(
        '.recharts-rectangle, .recharts-sector, .recharts-dot, .recharts-curve, .recharts-radar-polygon, .recharts-scatter-symbol',
      ),
    ).length,
    emptyTexts,
    kpiEmpty,
    kpiFilled,
    loading: !!content?.querySelector(
      '[data-slot="skeleton"], [role="progressbar"]',
    ),
  }
  const documentHeight = document.documentElement.scrollHeight
  return {
    surfaces,
    blank: !content || (text.length < 3 && controls.length === 0),
    tables,
    charts: [...(content?.querySelectorAll('.recharts-wrapper') ?? [])].filter(
      visible,
    ).length,
    forms: [...(content?.querySelectorAll('form') ?? [])].filter(visible)
      .length,
    emptyStates,
    frameIssues,
    firstScreen: {
      path: location.pathname,
      viewportHeight: innerHeight,
      documentHeight,
      verticalScroll: documentHeight > innerHeight,
    },
  }
}
