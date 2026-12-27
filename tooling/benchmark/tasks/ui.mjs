/** Match an action across the common interactive roles and titled icon controls. */
export function action(scope, words) {
  return ['button', 'link', 'menuitem', 'tab']
    .reduce(
      (matches, role) =>
        matches
          .or(scope.getByRole(role, { name: words }))
          .or(scope.getByRole(role).filter({ hasText: words })),
      // Ant Design repeats a field's label and a select's value in `title`.
      scope
        .getByTitle(words)
        .and(scope.locator(':not(label, .ant-select-selection-item)')),
    )
    .filter({ visible: true })
}

/** Click the first usable match, giving alternate presentations a short chance to appear. */
export async function tryClick(...choices) {
  for (const choice of choices) {
    const visible = choice.filter({ visible: true })
    const candidates = await visible.all()
    for (const target of candidates.length ? candidates : [visible.first()]) {
      if (
        await target.click({ timeout: 500 }).then(
          () => true,
          () => false,
        )
      )
        return true
    }
  }
  return false
}

/** Open a section using its navigation entry. */
export async function openSection(page, words) {
  const nav = page.locator(
    'nav, aside, [role=navigation], [role=menu], [role=tree]',
  )
  if (
    !(await tryClick(
      action(nav, words),
      action(page, words),
      nav.getByText(words),
    ))
  )
    throw new Error('The section could not be opened from the menu.')
}

/** Locate an editable form field by its label or placeholder. */
export function field(scope, words) {
  return (
    scope
      .getByRole('textbox', { name: words })
      .or(scope.getByRole('spinbutton', { name: words }))
      .or(
        scope
          .getByLabel(words)
          .and(scope.locator('input, textarea, [contenteditable=true]')),
      )
      .or(scope.getByPlaceholder(words))
      // Skip hidden mirror inputs/textareas (e.g. UI SDK's 1x1 aria-hidden form mirrors).
      .and(scope.locator(':not([aria-hidden=true])'))
      .filter({ visible: true })
      .first()
  )
}

/** Enter a search term using either a live field or an explicit search control. */
export async function search(page, value, words = /search|filter by name/i) {
  const candidates = page
    .getByRole('searchbox')
    .or(field(page, words))
    .filter({ visible: true })
  if (!(await candidates.count())) await tryClick(action(page, words))
  const input = candidates.first()
  const filled = await input.fill(value, { timeout: 1500 }).then(
    () => true,
    () => false,
  )
  if (!filled) throw new Error('There is no usable search field in the list.')
  const form = input.locator('xpath=ancestor::form[1]')
  const submitWords = /^(?:search|apply|go)$/i
  const submit = (scope) =>
    scope
      .getByRole('button', { name: submitWords })
      .or(scope.getByRole('button').filter({ hasText: submitWords }))
  if (!(await tryClick(submit(form), submit(page))))
    await input.press('Enter', { timeout: 500 }).catch(() => {})
}

/** Advance the list using a named control, numbered page, or pagination icon. */
export async function nextPage(
  page,
  words = /next|^›$|^→$/i,
  number = /^(?:page\s+)?[2۲٢]$/i,
) {
  if (
    !(await tryClick(
      action(page, words),
      page.locator(
        '[rel=next], .ant-pagination-next:not(.ant-pagination-disabled)',
      ),
      action(page.locator('nav, [role=navigation], .ant-pagination'), number),
      action(page, number),
    ))
  )
    throw new Error('The list has no usable control for the next page.')
}

/** Open the creation form for a new record. */
export async function openNew(page, words = /\b(?:new|add|create)\b/i) {
  if (!(await tryClick(action(page, words))))
    throw new Error('The form for adding a record could not be opened.')
}

/** Fill an editable field in a page, dialog, or drawer. */
export async function fillField(scope, words, value) {
  await field(scope, words)
    .fill(value, { timeout: 2000 })
    .catch(() => {
      throw new Error(`The form has no usable field matching ${words}.`)
    })
}

/** Submit the form using its save control. */
export async function save(page, words = /\b(?:save|submit|create|add)\b/i) {
  const form = page.locator('form, [role=dialog], [role=alertdialog]')
  if (!(await tryClick(action(form, words), action(page, words))))
    throw new Error('The form has no enabled save control.')
}

/** Find the visible confirmation action in a dialog or popover. */
export function confirmation(
  page,
  words = /^(?:confirm|delete(?: customer)?|yes(?:,? delete)?|ok|continue)$/i,
) {
  const popup = page.locator(
    '[role=alertdialog], [role=dialog], dialog, [role=tooltip], .ant-popconfirm',
  )
  return action(popup, words)
}

/** Confirm a pending action in a dialog or popover. */
export async function confirm(page, words) {
  if (!(await tryClick(confirmation(page, words))))
    throw new Error(
      'The confirmation did not offer a usable confirmation button.',
    )
}
