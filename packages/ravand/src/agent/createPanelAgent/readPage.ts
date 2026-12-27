import type { AnyRouter } from '@tanstack/react-router'
import type { AgentComponent } from '@ui-sdk/react/agent'
import { elementOf } from '@ui-sdk/react/observe'

import { agentFieldOf } from '../../app/agentParts'
import { menuItems } from '../../router/useMenu/useMenu'
import { type ListControl, type ListOnPage, listsOnPage } from './listControls'

const MAX_ROWS = 50
const SETTERS = ['setValue', 'setChecked', 'setPressed'] as const
const MODALS = ['dialog', 'alert-dialog', 'drawer', 'sheet']
/** What an agent may not read, wherever it is. */
const UNREAD =
  '[data-agent-hidden], [data-agent-secret], [aria-hidden="true"], [hidden], script, style'

/** A dialog or a menu stays where it was opened from, such as in a table's row. */
const POPUP = '[popover]'
const LIST = '[data-slot="data-table"], [data-slot="data-table-pagination"]'

/** Part of a list, and not of a dialog or a menu opened from it. */
function isInList(element: Element) {
  const list = element.closest(LIST)
  const popup = element.closest(POPUP)
  return !!list && !(popup && list.contains(popup))
}

/** The action that sets a component's value, if it has one. */
export const setterOf = (component: AgentComponent) =>
  SETTERS.find((action) => component.actions.includes(action))

const valueOf = (component: AgentComponent) =>
  component.value ?? component.checked ?? component.pressed ?? null

const holdsValue = (component: AgentComponent) =>
  !!setterOf(component) ||
  (component.disabled === true &&
    ('value' in component || 'checked' in component))

const isModal = ({ component, open }: AgentComponent) =>
  open === true && MODALS.includes(component)

export function readText(root: Element): string {
  const words: string[] = []
  const walk = (node: Node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === Node.TEXT_NODE)
        words.push(child.textContent?.trim() ?? '')
      else if (
        child instanceof Element &&
        !child.matches(UNREAD) &&
        !child.matches(POPUP)
      )
        walk(child)
    }
  }
  walk(root)
  return words.filter(Boolean).join(' ')
}

export const elementFor = (component: AgentComponent): Element | undefined => {
  try {
    return elementOf(component.ref)
  } catch {
    return undefined
  }
}

/** The modal on top, which is all a person can reach while it is open. */
const topModal = () =>
  [...document.querySelectorAll('[aria-modal="true"][data-open]')].at(-1)

export const ROWS =
  '[data-slot="data-table"] tbody > tr, [data-slot="data-table"] [data-slot="data-table-card"]'

const PRESSABLE = ['button', 'a[href]', 'input', 'select', 'textarea']

/**
 * The bridge's list of components. It stops after 100, and three buttons in each row of a table are
 * more than that, so what isn't asked for is marked hidden while a long page is read: what is outside
 * `within`, what a modal covers, or else the rows of the tables, which `describeList` reads.
 */
export function snapshotOf(
  bridge: { snapshot: () => AgentComponent[] },
  within = topModal(),
): AgentComponent[] {
  const all = bridge.snapshot()
  if (!all.some(({ component }) => component === 'more')) return all
  const marked = [
    ...document.querySelectorAll(
      within ? PRESSABLE.join() : `:is(${ROWS}) :is(${PRESSABLE.join()})`,
    ),
  ].filter(
    (element) =>
      (within ? !within.contains(element) : isInList(element)) &&
      !element.hasAttribute('data-agent-hidden'),
  )
  for (const element of marked) element.setAttribute('data-agent-hidden', '')
  try {
    const found = bridge.snapshot()
    const refs = new Set(found.map(({ ref }) => ref))
    // A dialog's button and backdrop are outside its window, and hide it with them.
    const open = all.filter((one) => isModal(one) && !refs.has(one.ref))
    return [...open, ...found]
  } finally {
    for (const element of marked) element.removeAttribute('data-agent-hidden')
    // It keeps what was hidden when it last looked.
    bridge.snapshot()
  }
}

export interface PageRead {
  /** Everything `set_fields` takes. */
  controls: AgentComponent[]
  /** Everything `press` takes by its own name. */
  buttons: AgentComponent[]
  lists: ListOnPage[]
  /** The bridge's own list, for a name found nowhere above. */
  components: AgentComponent[]
  modal: AgentComponent | undefined
}

/** What a person can reach now: not what a modal covers, and not what left the page. */
export function collect(components: AgentComponent[]): PageRead {
  const live = components.filter((one) => !one.offPage && one.label)
  const cover = topModal()
  const isReachable = (element: Element) =>
    !element.closest('[inert]') && (!cover || cover.contains(element))
  const lists = listsOnPage(document).filter(({ element }) =>
    isReachable(element),
  )
  const modal = live.findLast(isModal)
  const reached = live.flatMap((component) => {
    const element = elementFor(component)
    if (!element || component === modal || !isReachable(element)) return []
    // A list's own controls are in `lists`: filters without their pause while typing, on a phone too.
    if (isInList(element)) return []
    const isFilter =
      element.closest('[data-slot="data-table-toolbar"]') &&
      lists.some(({ controls }) =>
        controls.some(
          ({ kind, name }) =>
            kind === 'filter' && component.label?.startsWith(name),
        ),
      )
    return isFilter ? [] : [component]
  })
  const controls = reached.filter(holdsValue)
  // A date picker is also a button and a popover, of the same name.
  const named = new Set(controls.map(({ label }) => label))
  const seen = new Set<string | Element | undefined>()
  const buttons = reached.filter((one) => {
    if (holdsValue(one) || isModal(one) || !one.actions.includes('press'))
      return false
    if (named.has(one.label) || !one.label) return false
    const key = `${one.section ?? ''}>${one.row ?? ''}>${one.label}`
    // Its tooltip and the dialog it opens are components on the same element.
    const element = elementFor(one)
    if (seen.has(element) || ('open' in one && seen.has(key))) return false
    seen.add(key).add(element)
    return true
  })
  return {
    controls,
    buttons,
    lists,
    components: reached,
    modal,
  }
}

/** Without the keys that say nothing, to keep a read short. */
const compact = <T extends object>(value: T) =>
  Object.fromEntries(
    Object.entries(value).filter(
      ([, item]) =>
        item !== undefined &&
        item !== false &&
        !(Array.isArray(item) && item.length === 0),
    ),
  )

/** A choice reads as its label, which is what the model sends back. */
function shownValue(component: AgentComponent, element: Element | undefined) {
  const value = valueOf(component)
  if (value === '[redacted]') {
    // A private value; an empty list of files is one too.
    const own = element && agentFieldOf(element)?.get()
    return Array.isArray(own) && !own.length ? null : 'filled, private'
  }
  const label = (one: unknown) =>
    component.items?.find((item) => item.value === one)?.label ?? one
  return Array.isArray(value) ? value.map(label) : label(value)
}

function describeControl(component: AgentComponent) {
  const errors = component.errors as unknown[] | undefined
  const element = elementFor(component)
  return compact({
    ref: component.ref,
    name: component.label,
    kind: component.component,
    value: shownValue(component, element),
    choices: component.items?.map(({ label }) => label),
    moreChoices: component.more,
    min: component.min,
    max: component.max,
    required: component.required,
    invalid:
      !!errors?.length ||
      element?.matches('[aria-invalid="true"], [data-invalid]') ||
      !!element?.querySelector('[aria-invalid="true"]'),
    disabled: component.disabled,
    needsPerson: component.confirm,
    section: component.section,
    row: component.row,
  })
}

const describeListControl = ({
  ref,
  name,
  kind,
  value,
  takes,
  choices,
}: ListControl) =>
  compact({ ref, name, kind, value, takes, choices: choices?.slice(0, 50) })

function describeList({ element, table, query, controls }: ListOnPage) {
  const columns = table
    .getVisibleLeafColumns()
    .filter(({ id }) => id !== 'select' && id !== 'actions')
  const all = table.getVisibleLeafColumns()
  const count = table.getRowModel().rows.length
  const ready = !query?.isPending && !query?.isError && count > 0
  const heads = [...element.querySelectorAll('thead th')]
  const rows = !ready
    ? []
    : element.matches('[data-layout="cards"]')
      ? [...element.querySelectorAll('[data-slot="data-table-card"]')].map(
          (card) => [readText(card)],
        )
      : [...element.querySelectorAll('tbody > tr')].map((row) =>
          all.flatMap((column, index) =>
            columns.includes(column) && row.children[index]
              ? [readText(row.children[index])]
              : [],
          ),
        )
  // Every row has the same ones, often with the row's own name in theirs.
  const actions = [
    ...(element
      .querySelector('[data-slot="row-actions"]')
      ?.querySelectorAll('button, a') ?? []),
  ].filter((action) => !action.closest(UNREAD) && isInList(action))
  return compact({
    controls: controls.map(describeListControl),
    columns: element.matches('[data-layout="cards"]')
      ? undefined
      : all.flatMap((column, index) =>
          columns.includes(column) && heads[index]
            ? [readText(heads[index])]
            : [],
        ),
    rows: rows.slice(0, MAX_ROWS),
    moreRows: rows.length > MAX_ROWS ? rows.length - MAX_ROWS : undefined,
    total: ready ? table.options.rowCount : undefined,
    firstRowButtons: [
      ...new Set(
        actions.map(
          (action) => action.getAttribute('aria-label') ?? readText(action),
        ),
      ),
    ],
    empty: !query?.isPending && !query?.isError && count === 0,
    failed: query?.isError,
  })
}

/** The page for the model: short, in order, and only what a person can reach. */
export function describePage(
  router: AnyRouter,
  components: AgentComponent[],
  loading: boolean,
) {
  const { controls, buttons, lists, modal } = collect(components)
  const closed = components.find(({ component }) => component === 'closed')
  const choices = new Set(
    controls.flatMap(({ items = [] }) => items.map(({ label }) => label)),
  )
  const more = components.find(({ component }) => component === 'more')
  return compact({
    title: document.title,
    path: router.state.location.pathname,
    loading,
    // Open over the page, so nothing else can be reached.
    dialog:
      modal &&
      compact({
        name: modal.label,
        text: modal.text,
      }),
    controls: controls.map(describeControl),
    buttons: buttons.map((button) =>
      compact({
        ref: button.ref,
        name: button.label,
        disabled: button.disabled,
        needsPerson: button.confirm,
        section: button.section,
        row: button.row,
      }),
    ),
    lists: lists.map(describeList),
    closedSections: (closed?.closed as string[] | undefined)?.filter(
      (name) => !choices.has(name),
    ),
    notListed: more?.more,
    pages: modal
      ? undefined
      : menuItems(router).map(({ title, to }) => ({ title, path: to })),
  })
}
