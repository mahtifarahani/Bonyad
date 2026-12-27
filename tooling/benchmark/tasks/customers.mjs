import {
  action,
  confirm,
  confirmation,
  field,
  fillField,
  nextPage,
  openNew,
  openSection,
  save,
  search,
  tryClick,
} from './ui.mjs'

const apiDescription = `# API

The app and the API share one origin; the API is under \`/api\`. It is not running in this workspace.

A customer: \`{ "id": 101, "name": "…", "email": "…", "city": "…", "status": "active" | "blocked", "credit": 1250000, "member_since": "2026-11-30" }\`

| Request | Answer |
| --- | --- |
| \`GET /api/customers\` | \`200 { "data": [customer], "meta": { "total": 57, "page": 1, "per_page": 10 } }\` |
| \`GET /api/customers/:id\` | \`200 { "data": customer }\` |
| \`POST /api/customers\` | \`201 { "data": customer }\` |
| \`PATCH /api/customers/:id\` (only the changed fields are needed) | \`200 { "data": customer }\` |
| \`DELETE /api/customers/:id\` | \`204\`, no body |

The list takes \`page\` (from 1), \`per_page\` (at most 100), \`search\` (name or email), \`status\`, \`sort\` (a field's name) and \`order\` (\`asc\` or \`desc\`).

\`name\` and \`email\` are required and an email is used only once. Data that is not valid gets \`422 { "message": "…", "details": [{ "field": "email", "message": "…" }] }\`.
`

const section = /^customers$/i
const newCustomer =
  /^(?:(?:new|add|create)(?: (?:a )?customer)?|add new(?: customer)?)$/i
const saveCustomer =
  /^(?:save(?: changes| customer)?|submit|create(?: customer)?|add(?: customer)?|update(?: customer)?)$/i
const nameField = /^(?:customer |full )?name\s*[*:]?$/i
const emailField = /^(?:customer )?e-?mail(?: address)?\s*[*:]?$/i
const searchField = /search|find customers|filter by name|name or e-?mail/i
const blocked = /^blocked(?:\s*\(\d+\))?$/i
const remove = /\b(?:delete|remove)\b/i
const edit = /\b(?:edit|update)\b/i

const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const listReplies = (api) =>
  api.log.filter(
    (entry) =>
      entry.method === 'GET' &&
      entry.path === '/api/customers' &&
      entry.status === 200,
  )
const returned = (api) => [
  ...new Map(
    listReplies(api).flatMap(({ response }) =>
      response.data.map((row) => [row.id, row]),
    ),
  ).values(),
]

async function waitUntil(predicate, message, ms = 4500) {
  const end = Date.now() + ms
  do {
    const result = await predicate()
    if (result) return result
    await new Promise((resolve) => setTimeout(resolve, 70))
  } while (Date.now() < end)
  throw new Error(message)
}

function sameNames(left, right) {
  return (
    left.length === right.length && left.every((name) => right.includes(name))
  )
}

const recordSelector =
  'tr, [role=row], article, li, [role=listitem], [data-slot=card], .MuiCard-root, .ant-card'
const overlays =
  '[role=alert], [role=status], [role=log], [role=dialog], [role=alertdialog], [aria-live], dialog, [data-sonner-toast], [data-slot=toast], .ant-notification, .MuiSnackbar-root'

function listText(page, name) {
  return page
    .getByText(name, { exact: true })
    .and(page.locator(`:not(:is(${overlays}), :is(${overlays}) *)`))
    .filter({ visible: true })
}

async function shown(page, rows) {
  if (!rows.length) return []
  const names = new RegExp(
    `^(?:${rows.map(({ name }) => escape(name)).join('|')})$`,
  )
  const matches = listText(page, names)
  const records = matches.and(page.locator(`:is(${recordSelector}) *`))
  const list = (await records.count()) ? records : matches
  const texts = await list.allTextContents()
  return [...new Set(texts.map((text) => text.trim().replace(/\s+/g, ' ')))]
}

async function openList({ page, api, open }) {
  await open()
  await openSection(page, section)
  return waitUntil(async () => {
    const names = await shown(page, returned(api))
    return names.length && names
  }, 'The Customers menu did not open a list with names from the server.')
}

async function showSubset(page, api, pool, pageSize, query, message) {
  const names = pool.map(({ name }) => name)
  return waitUntil(async () => {
    const visible = await shown(page, api.db.customers)
    const response = listReplies(api).findLast((entry) => query(entry.query))
    const available = returned(api).map(({ name }) => name)
    // For a paginated server result, the visible page must match the response.
    if (
      response &&
      response.response.data.length < pool.length &&
      response.response.meta.total === pool.length
    ) {
      const expected = response.response.data.map(({ name }) => name)
      return expected.length && sameNames(visible, expected) && visible
    }
    const expectedCount = Math.min(pool.length, pageSize)
    return (
      visible.length === expectedCount &&
      visible.every(
        (name) => names.includes(name) && available.includes(name),
      ) &&
      visible
    )
  }, message)
}

async function searchList(context, initial) {
  const { page, api } = context
  const target = returned(api).find(({ name }) => name === initial[0])
  const term = target.name.split(' ')[0]
  const matches = api.db.customers.filter(({ name, email }) =>
    [name, email].some((value) =>
      value.toLowerCase().includes(term.toLowerCase()),
    ),
  )
  await search(page, term, searchField)
  const names = await showSubset(
    page,
    api,
    matches,
    initial.length,
    (query) => query.search?.toLowerCase() === term.toLowerCase(),
    'The search did not show a complete page containing only the matching customers.',
  )
  return { names, term }
}

const statusField =
  /^(?:\*\s*)?(?:filter by )?(?:customer )?status(?:\b.*)?$|^all statuses$/i
const statusOptions = [
  'option',
  'menuitem',
  'menuitemradio',
  'menuitemcheckbox',
  'radio',
  'checkbox',
  'tab',
  'button',
]
const statusPopup =
  '.ant-select-dropdown, [role=listbox], [role=menu], .ant-table-filter-dropdown'

function statusChoices(page, words) {
  return statusOptions
    .map((role) => page.getByRole(role, { name: words }))
    .reduce((left, right) => left.or(right))
}

async function selectNativeStatus(page, words, scope = page) {
  const option = page.locator('option').filter({ hasText: words })
  const select = scope
    .locator('select')
    .filter({ has: option, visible: true })
    .first()
  if (!(await select.count())) return false
  const label = (
    await select
      .locator('option')
      .filter({ hasText: words })
      .first()
      .textContent()
  ).trim()
  await select.selectOption({ label }, { timeout: 800 })
  return true
}

function statusControl(scope) {
  return scope
    .getByRole('combobox', { name: statusField })
    .or(
      scope
        .locator('.ant-select, [role=combobox]')
        .filter({ hasText: statusField }),
    )
    .or(action(scope, statusField).and(scope.locator(':not(label, legend)')))
}

const applyFilters = /^(?:apply(?: filters?)?|search|go|show results)$/i

async function chooseBlocked(page) {
  const header = page.getByRole('columnheader', { name: /status/i })
  const control = statusControl(page)
    .or(header.locator('.ant-table-filter-trigger'))
    .or(action(header, /filter/i))
  const addFilter = action(
    page,
    /^(?:add filters?|filters?|filter customers)$/i,
  )
  const menuStatus = statusChoices(
    page.locator('[role=menu], .ant-dropdown, [data-popup]'),
    /^status$/i,
  )
  for (const opener of [
    control,
    addFilter,
    menuStatus,
    control,
    menuStatus,
    control,
  ]) {
    if (await selectNativeStatus(page, blocked)) {
      await tryClick(action(page, applyFilters))
      return
    }
    if (
      await tryClick(
        statusChoices(page, blocked).or(
          page.locator(statusPopup).getByText(blocked),
        ),
      )
    ) {
      const popup = page.locator(
        '.ant-table-filter-dropdown, [role=dialog], [role=menu], [data-slot=popover-content], [data-popup]',
      )
      await tryClick(
        action(popup, /^(?:ok|apply(?: filters?)?|done)$/i),
        action(page, applyFilters),
      )
      return
    }
    await tryClick(opener)
  }
  throw new Error('The status filter did not offer a usable Blocked option.')
}

function record(page, row) {
  const label = listText(page, row.name)
  return page
    .locator(recordSelector)
    .filter({ has: label, visible: true })
    .last()
}

async function rowAction(page, row, words) {
  const item = record(page, row)
  const named = new RegExp(
    `${words.source}.*${escape(row.name)}|${escape(row.name)}.*${words.source}`,
    'i',
  )
  const icon = words === edit ? /edit|pencil|form/i : /delete|trash|remove/i
  const iconButtons = item.getByRole('button').filter({
    has: page
      .locator('svg, span[role=img]')
      .and(
        page.locator(
          words === edit
            ? '[data-icon*=edit], [class*=pencil], [class*=icon-edit], [aria-label*=edit i], [data-testid*=Edit]'
            : '[data-icon*=delete], [class*=trash], [aria-label*=delete i], [data-testid*=Delete]',
        ),
      ),
  })
  const choices = [
    action(item, words),
    action(page, named),
    item.getByRole('button', { name: icon }),
    iconButtons,
  ]
  for (const choice of choices) {
    if (
      (await choice.filter({ visible: true }).count()) &&
      (await tryClick(choice))
    )
      return true
  }
  const menu = item
    .locator('button[aria-haspopup=menu], [role=button][aria-haspopup=menu]')
    .or(action(item, /actions?|more|options|ellipsis|^⋯$|^…$/i))
  if (
    (await menu.filter({ visible: true }).count()) &&
    (await tryClick(menu))
  ) {
    if (
      await tryClick(
        action(
          page.locator(
            '[role=menu], [role=dialog], .ant-dropdown, [data-popup]',
          ),
          words,
        ),
        page.getByRole('menuitem', { name: words }),
      )
    )
      return true
    await page.keyboard.press('Escape')
  }
  return false
}

async function openEdit(page, row) {
  const item = record(page, row)
  const label = listText(page, row.name)
  const name = field(page, nameField)
  if (!(await rowAction(page, row, edit))) {
    const safeLink = item
      .getByRole('link')
      .and(page.locator('a:not([href^="mailto:" i], [href^="tel:" i])'))
    if (await tryClick(label, safeLink, item)) {
      if (
        await name.waitFor({ timeout: 550 }).then(
          () => true,
          () => false,
        )
      )
        return
      if (await listText(page, row.name).count()) await tryClick(safeLink, item)
      if (!(await name.count())) await tryClick(action(page, edit))
    }
  }
  await name.waitFor({ timeout: 2200 }).catch(() => {
    throw new Error(`Opening ${row.name} did not show the edit form.`)
  })
}

async function newForm(context) {
  await openList(context)
  await openNew(context.page, newCustomer)
}

const createdName = 'Robin Benchmark'
const createdEmail = 'robin.benchmark@example.net'

async function markedRequired(scope, words, control) {
  const marker = scope
    .locator('label, legend')
    .filter({ hasText: words })
    .filter({ hasText: /[*]|required/i })
    .or(
      scope.locator('label.ant-form-item-required').filter({ hasText: words }),
    )
    .filter({ visible: true })
  return Boolean(
    (await marker.count()) ||
    (await control
      .first()
      .evaluate(
        (element) =>
          element.required || element.getAttribute('aria-required') === 'true',
        undefined,
        { timeout: 200 },
      )
      .catch(() => false)),
  )
}

async function validationFeedback(page, inputs) {
  const fieldMessages = await Promise.all(
    inputs.map((input) =>
      input
        .evaluate(
          (element) => {
            const visibleText = (node) =>
              node?.getClientRects().length &&
              getComputedStyle(node).visibility !== 'hidden' &&
              node.textContent.trim()
            const messages = []
            if (
              element.validity?.valueMissing &&
              (element.matches(':user-invalid') ||
                element === document.activeElement)
            )
              messages.push(element.validationMessage)
            const references = [
              'aria-describedby',
              'aria-errormessage',
            ].flatMap(
              (attribute) =>
                element.getAttribute(attribute)?.split(/\s+/) ?? [],
            )
            if (
              element.getAttribute('aria-invalid') === 'true' ||
              element.hasAttribute('aria-errormessage')
            ) {
              for (const id of references)
                messages.push(visibleText(document.getElementById(id)))
              const group =
                element.closest(
                  '[data-field], [data-slot=field], .MuiFormControl-root, .ant-form-item, fieldset',
                ) ?? element.parentElement
              for (const node of group.querySelectorAll(
                '[role=alert], [data-slot=field-error], [class*=error i], p, small',
              ))
                if (!node.contains(element)) messages.push(visibleText(node))
              // An adjacent message can be plain text inside a custom field wrapper.
              messages.push(visibleText(element.nextElementSibling))
            }
            return messages.filter(Boolean)
          },
          undefined,
          { timeout: 450 },
        )
        .catch(() => []),
    ),
  )
  const alerts = await page
    .locator('[role=alert], [aria-live], [data-slot=field-error]')
    .filter({ hasText: /\b(?:name|e-?mail)\b/i, visible: true })
    .allTextContents()
  return [...fieldMessages.flat(), ...alerts]
    .map((message) => message.trim())
    .filter(Boolean)
}

async function fillRequiredExtras(page) {
  const form = page.locator('form, [role=dialog], [role=alertdialog]')
  for (const [words, value] of [
    [/\bcity\b/i, 'Berlin'],
    [/\bcredit\b/i, '1000'],
    [/member since|membership date/i, '2026-11-30'],
  ]) {
    const input = field(form, words)
    if (
      (await input.count()) &&
      !(await input.inputValue({ timeout: 300 })) &&
      (await markedRequired(form, words, input))
    ) {
      await fillField(form, words, value)
    }
  }

  // A date picker without a text field: any day of the month it opens on.
  const since = /member since|membership date/i
  const picker = form
    .getByRole('button', { name: since })
    .or(form.getByRole('button', { name: /^(?:pick|select|choose) a date$/i }))
    .filter({ visible: true })
  if (
    !(await field(form, since).count()) &&
    (await picker.count()) &&
    (await tryClick(picker))
  ) {
    const day = page.getByRole('gridcell', { name: /\b15(?:th)?\b/ })
    await day
      .first()
      .waitFor({ timeout: 1500 })
      .catch(() => {})
    await tryClick(day.getByRole('button'), day)
    await page.waitForTimeout(200)
  }

  const control = form
    .getByRole('combobox', { name: statusField })
    .or(
      form
        .getByLabel(statusField)
        .and(form.locator(':not([aria-hidden=true])')),
    )
  const active = /^active$/i
  if (!(await markedRequired(form, statusField, control))) return
  if (await selectNativeStatus(page, active, form)) return
  const radio = form.getByRole('radio', { name: active })
  if ((await radio.count()) && (await tryClick(radio))) return
  if (
    await tryClick(
      form.getByRole('combobox', { name: statusField }),
      statusControl(form),
    )
  ) {
    await tryClick(
      page
        .locator('.ant-select-dropdown .ant-select-item-option-content')
        .filter({ hasText: active }),
      statusChoices(page, active).or(
        page.locator(statusPopup).getByText(active),
      ),
    )
  }
}

async function fillNew(page, email = createdEmail) {
  await fillField(page, nameField, createdName)
  await fillField(page, emailField, email)
  await fillRequiredExtras(page)
}

async function write(api, method, path, status, message) {
  return api.waitFor(
    (log) =>
      log.find(
        (entry) =>
          entry.method === method &&
          entry.path === path &&
          entry.status === status,
      ),
    message,
    // react-admin holds a save back for five seconds, while it can be undone.
    9000,
  )
}

function requireResult(condition, message) {
  if (!condition) throw new Error(message)
}

async function showSaved(context, row) {
  const { page, api } = context
  const visible = () => listText(page, row.name).count()
  if (await waitUntil(visible, '', 900).catch(() => false)) return
  // Some forms stay open or redirect to the record. Check the saved name on the list too.
  await openSection(page, section)
  if (await waitUntil(visible, '', 900).catch(() => false)) return
  const listUrl = page.url()
  const found = async () =>
    (await visible()) &&
    returned(api).some(({ id, name }) => id === row.id && name === row.name)
  if (
    await search(page, row.name, searchField)
      .then(() => waitUntil(found, '', 2200))
      .catch(() => false)
  )
    return

  // Saving is independently usable when a customer can be found by browsing.
  await page.goto(listUrl)
  let current = await waitUntil(
    async () => {
      const names = await shown(page, returned(api))
      return names.length && names
    },
    'The customer list did not reopen after saving.',
    2000,
  )
  const end = Date.now() + 8500
  while (Date.now() < end) {
    if (await found()) return
    if (
      !(await nextPage(page).then(
        () => true,
        () => false,
      ))
    )
      break
    const next = await waitUntil(
      async () => {
        const names = await shown(page, returned(api))
        return names.length && !sameNames(current, names) && names
      },
      '',
      1200,
    ).catch(() => false)
    if (!next) break
    current = next
  }
  throw new Error(
    `The saved customer ${row.name} could not be found in the list.`,
  )
}

async function checkList(context) {
  const baseline = await openList(context)
  const { page, api } = context
  await waitUntil(async () => {
    const names = await shown(page, api.db.customers)
    if (names.length < baseline.length) return false
    const data = returned(api)
    return (
      await Promise.all(
        names.map(async (name) => {
          const row = data.find((customer) => customer.name === name)
          if (!row) return false
          const item = record(page, row)
          const scope = (await item.count()) ? item : page
          const status = new RegExp(`^${row.status}$`, 'i')
          // An icon with a title can say it too.
          return (
            (await scope.getByText(status).filter({ visible: true }).count()) +
              (await scope
                .getByTitle(status)
                .filter({ visible: true })
                .count()) >
            0
          )
        }),
      )
    ).every(Boolean)
  }, 'The list does not show the name and correct status of each customer on the page.')
}

async function checkSort(context) {
  const { page, api } = context
  const initial = await openList(context)
  const header = page.getByRole('columnheader', { name: /\bname\b/i })
  const sortBy = /sort(?: by)?(?: customer)? name|^name(?: sort)?$/i
  const ascending =
    /^(?:sort )?(?:ascending|asc\b.*|a\s*[-–→]\s*z|a to z|name.*ascending)$/i
  const descending =
    /^(?:sort )?(?:descending|desc\b.*|z\s*[-–→]\s*a|z to a|name.*descending)$/i
  const sorted = api.db.customers
    .map(({ name }) => name)
    .toSorted((a, b) => a.localeCompare(b))
  const differs = (names, other) => names.some((name, i) => name !== other[i])
  for (let attempt = 0; attempt < 3; attempt++) {
    const native = page
      .locator('select')
      .filter({ has: page.locator('option').filter({ hasText: /name/i }) })
      .filter({ visible: true })
      .first()
    if (await native.count()) {
      const options = await native.locator('option').allTextContents()
      const named = options.filter((label) => /name/i.test(label))
      if (named[attempt])
        await native.selectOption({ label: named[attempt] }, { timeout: 800 })
    } else if (
      await tryClick(
        header.locator('.ant-table-column-sorters'),
        header.getByRole('button', { name: /sort|name/i }),
        action(page, sortBy),
        header.locator('[class*=sorter]'),
        header,
        action(page, /^sort(?: by)?$/i),
      )
    ) {
      const words = differs(initial, sorted) ? ascending : descending
      const opposite = words === ascending ? descending : ascending
      const popup = page.locator(
        '[role=menu], [role=listbox], [role=dialog], .ant-dropdown, [data-popup], [data-slot=popover-content]',
      )
      await tryClick(
        action(popup, words)
          .or(popup.getByRole('option', { name: words }))
          .or(popup.getByRole('menuitemradio', { name: words }))
          .or(popup.getByText(words)),
        action(page, words),
        popup.getByText(/^(?:customer )?name$/i),
        action(popup, opposite).or(popup.getByText(opposite)),
      )
    }
    const valid = await waitUntil(
      async () => {
        const names = await shown(page, api.db.customers)
        if (
          names.length !== initial.length ||
          !differs(names, initial) ||
          !names.every((name) => returned(api).some((row) => row.name === name))
        )
          return false
        return [sorted, sorted.toReversed()].some(
          (order) => !differs(names, order),
        )
      },
      '',
      1150,
    ).catch(() => false)
    if (valid) return
  }
  throw new Error(
    'Sorting by name did not show the customers in alphabetical or reverse alphabetical order.',
  )
}

async function checkDelete(context) {
  const { page, api } = context
  const names = await openList(context)
  const row = returned(api).find(({ name }) => name === names[0])
  const path = `/api/customers/${row.id}`
  const pending = () =>
    api.log.some(
      (entry) =>
        entry.method === 'DELETE' && entry.path.startsWith('/api/customers'),
    )
  let ask
  const onDialog = (dialog) => {
    if (dialog.type() === 'confirm' && dialog.message().trim()) ask = dialog
    else void dialog.dismiss().catch(() => {})
  }
  const requestDelete = async () => {
    if (await rowAction(page, row, remove)) return true
    const listUrl = page.url()
    if (
      await openEdit(page, row).then(
        () => true,
        () => false,
      )
    ) {
      if (await tryClick(action(page, remove))) return true
    }
    if (page.url() !== listUrl) {
      await page.goto(listUrl)
    } else if (!(await listText(page, row.name).count())) {
      await page.keyboard.press('Escape')
    }
    const checkbox = record(page, row)
      .getByRole('checkbox')
      .filter({ visible: true })
      .first()
    if ((await checkbox.count()) && (await tryClick(checkbox))) {
      const unscoped = action(
        page,
        /^(?:delete|remove)(?: selected(?: customers?)?)?$/i,
      ).and(page.locator(`:not(:is(${recordSelector}) *)`))
      if (await tryClick(unscoped)) return true
      await tryClick(checkbox)
    }
    return false
  }
  page.on('dialog', onDialog)
  try {
    const click = requestDelete().catch(() => false)
    await waitUntil(
      async () => {
        requireResult(
          !pending(),
          'A customer was deleted before the panel asked for confirmation.',
        )
        return ask || (await confirmation(page).count())
      },
      'Deleting the customer did not ask for confirmation.',
      8500,
    )
    if (ask) await ask.accept()
    else await confirm(page)
    await click
    await write(
      api,
      'DELETE',
      path,
      204,
      'Confirming did not delete the selected customer.',
    )
    requireResult(
      !api.db.customers.some(({ id }) => id === row.id),
      'The selected customer is still saved after confirming deletion.',
    )
    await waitUntil(async () => {
      const visible = await shown(page, returned(api))
      return (
        visible.length &&
        !visible.includes(row.name) &&
        !(await confirmation(page).count())
      )
    }, 'The deleted customer still appears in the list, or the list did not reopen.')
  } finally {
    if (ask) await ask.dismiss().catch(() => {})
    page.off('dialog', onDialog)
  }
}

export default {
  id: 'customers',
  title: 'Customers',
  prompt:
    'Add a Customers section to this admin panel, with its own menu entry. The API is in API.md. People need to search, filter by status, sort by name, go through the pages, and add, edit and delete customers. A link to what they see should show the same thing to a colleague. Ask before deleting, and show the server’s errors in the form.',
  api: apiDescription,
  checks: [
    {
      id: 'list',
      label:
        'The Customers menu entry opens the list, with each customer’s name and status',
      run: checkList,
    },
    {
      id: 'search',
      label: 'Searching the list shows only the matching customers',
      run: async (context) => {
        await searchList(context, await openList(context))
      },
    },
    {
      id: 'filter',
      label: 'Filtering by the status Blocked shows only blocked customers',
      run: async (context) => {
        const initial = await openList(context)
        const { page, api } = context
        await chooseBlocked(page)
        await showSubset(
          page,
          api,
          api.db.customers.filter(({ status }) => status === 'blocked'),
          initial.length,
          (query) => query.status === 'blocked',
          'The Blocked filter did not show a complete page containing only blocked customers.',
        )
      },
    },
    { id: 'sort', label: 'The list can be sorted by name', run: checkSort },
    {
      id: 'pages',
      label: 'Going to the next page shows other customers',
      run: async (context) => {
        const { page, api } = context
        const initial = await openList(context)
        await nextPage(page)
        await waitUntil(async () => {
          const visible = await shown(page, api.db.customers)
          if (!visible.length || visible.some((name) => initial.includes(name)))
            return false
          const replies = listReplies(api)
          const next = replies.findLast(
            ({ response }) => response.meta.page === 2,
          )
          if (next && next.response.meta.total === api.db.customers.length)
            return sameNames(
              visible,
              next.response.data.map(({ name }) => name),
            )
          const known = returned(api).map(({ name }) => name)
          return (
            visible.length ===
              Math.min(
                initial.length,
                api.db.customers.length - initial.length,
              ) && visible.every((name) => known.includes(name))
          )
        }, 'The next page did not show a complete page of different customers.')
      },
    },
    {
      id: 'link',
      label:
        'Opening the link of a searched list in another browser shows the same customers',
      run: async (context) => {
        const initial = await openList(context)
        const { names, term } = await searchList(context, initial)
        const other = await context.visitor(context.page.url())
        await waitUntil(async () => {
          const visible = await shown(other, context.api.db.customers)
          return sameNames(visible, names)
        }, `Opening the searched link in a fresh browser did not show the same results for “${term}”.`)
      },
    },
    {
      id: 'create',
      label: 'A new customer can be added and is saved',
      run: async (context) => {
        const { page, api } = context
        await newForm(context)
        await fillNew(page)
        await save(page, saveCustomer)
        const first = await api.waitFor(
          (log) =>
            log.find(
              ({ method, path }) =>
                method === 'POST' && path === '/api/customers',
            ),
          'Saving the new customer did not create a record.',
          4500,
        )
        const dateError = first.response?.details?.some(
          (detail) => detail.field === 'member_since',
        )
        if (first.status === 422 && dateError) {
          await fillField(page, /member since|membership date/i, '2026-11-30')
          await save(page, saveCustomer)
        }
        const { response } = await write(
          api,
          'POST',
          '/api/customers',
          201,
          'Saving the new customer did not create a record.',
        )
        requireResult(
          api.db.customers.some(
            ({ id, name, email }) =>
              id === response.data.id &&
              name === createdName &&
              email === createdEmail,
          ),
          'The new customer was saved with a different name or email.',
        )
        await showSaved(context, response.data)
      },
    },
    {
      id: 'required',
      label: 'Saving an empty form saves nothing and says what is missing',
      run: async (context) => {
        const { page, api } = context
        await newForm(context)
        const before = api.db.customers.length
        const submit = action(
          page.locator('form, [role=dialog]'),
          saveCustomer,
        ).first()
        const disabled = await submit
          .isDisabled({ timeout: 800 })
          .catch(() => false)
        const name = field(page, nameField)
        const email = field(page, emailField)
        const beforeErrors = await validationFeedback(page, [name, email])
        if (!disabled) await save(page, saveCustomer)
        await waitUntil(async () => {
          if (!(await name.count()) || !(await email.count())) return false
          if (
            disabled &&
            (await markedRequired(page, nameField, name)) &&
            (await markedRequired(page, emailField, email))
          )
            return true
          const feedback = await validationFeedback(page, [name, email])
          return feedback.some((message) => !beforeErrors.includes(message))
        }, 'The empty form did not tell the user which required information was missing.')
        requireResult(
          api.db.customers.length === before &&
            !api.log.some(
              ({ method, path, status }) =>
                method === 'POST' &&
                path === '/api/customers' &&
                status === 201,
            ),
          'Submitting the empty form created a customer.',
        )
      },
    },
    {
      id: 'server-error',
      label:
        'When the server refuses an email that is already used, its message shows in the form',
      run: async (context) => {
        const { page, api } = context
        await newForm(context)
        const customer = returned(api)[0]
        await fillNew(page, customer.email)
        await save(page, saveCustomer)
        const { response } = await write(
          api,
          'POST',
          '/api/customers',
          422,
          'Saving a duplicate email did not produce a server validation error.',
        )
        const error = response.details.find(
          (detail) => detail.field === 'email',
        )
        requireResult(error, 'The server did not refuse the duplicate email.')
        const message = new RegExp(
          escape(error.message).replace(/\\\.$/, '') + '\\.?',
          'i',
        )
        await waitUntil(
          async () =>
            (await field(page, emailField).count()) &&
            (await page
              .locator('form, [role=dialog], dialog')
              .getByText(message)
              .filter({ visible: true })
              .count()),
          'The form did not show the server’s duplicate email message.',
        )
      },
    },
    {
      id: 'edit',
      label:
        'Editing a customer starts from their current data and saves the change',
      run: async (context) => {
        const { page, api } = context
        const names = await openList(context)
        const row = returned(api).find(({ name }) => name === names[0])
        await openEdit(page, row)
        await waitUntil(
          async () =>
            (await field(page, nameField)
              .inputValue({ timeout: 400 })
              .catch(() => '')) === row.name &&
            (await field(page, emailField)
              .inputValue({ timeout: 400 })
              .catch(() => '')) === row.email,
          'The edit form did not start with the customer’s current name and email.',
        )
        const name = `${row.name} Updated`
        await fillField(page, nameField, name)
        await save(page, saveCustomer)
        const { response } = await write(
          api,
          'PATCH',
          `/api/customers/${row.id}`,
          200,
          'Saving the edit did not update the selected customer.',
        )
        requireResult(
          api.db.customers.some(
            ({ id, name: saved, email }) =>
              id === row.id && saved === name && email === row.email,
          ),
          'The edited name was not saved alongside the customer’s existing email.',
        )
        await showSaved(context, response.data)
      },
    },
    {
      id: 'delete',
      label:
        'Deleting a customer asks first, deletes only after confirming, and removes them from the list',
      run: checkDelete,
    },
  ],
}
