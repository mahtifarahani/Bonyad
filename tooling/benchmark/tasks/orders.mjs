import { action, confirmation, nextPage, openSection, tryClick } from './ui.mjs'

const apiDoc = `# API

The app and the API share one origin; the API is under \`/api\`. It is not running in this workspace.

An order: \`{ "id": 501, "number": "SO-2001", "customer": "Quinn Abbott", "status": "pending" | "paid" | "shipped" | "cancelled", "cancel_reason": null, "total": 1539.5, "created_at": "2026-11-30T00:00:00.000Z", "items": [{ "product": "Walnut desk", "quantity": 1, "unit_price": 1450 }] }\`. Amounts are in US dollars.

| Request | Answer |
| --- | --- |
| \`GET /api/orders\` | \`200 { "data": [order], "meta": { "total": 43, "page": 1, "per_page": 10 } }\` |
| \`GET /api/orders/:id\` | \`200 { "data": order }\` |
| \`PATCH /api/orders/:id\` with \`{ "status", "cancel_reason" }\` | \`200 { "data": order }\` |
| \`POST /api/orders/ship\` with \`{ "ids": [501, 502] }\` | \`204\`, no body: all of them are shipped now |

The list takes \`page\` (from 1), \`per_page\` (at most 100), \`search\` (number or customer), \`status\`, \`sort\` (a field's name) and \`order\` (\`asc\` or \`desc\`).

\`cancel_reason\` is required when the status is \`cancelled\`. Data that is not valid gets \`422 { "message": "…", "details": [{ "field": "cancel_reason", "message": "…" }] }\`.
`

const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const lastOrdersResponse = (log, after = 0) =>
  log
    .slice(after)
    .findLast(
      (entry) =>
        entry.method === 'GET' &&
        entry.path === '/api/orders' &&
        entry.status === 200 &&
        Array.isArray(entry.response?.data) &&
        entry.response.data.length > 0,
    )

async function openOrders(page, api, open) {
  await open()
  await openSection(page, /\borders\b/i)
  const hit = await api.waitFor(
    (log) => lastOrdersResponse(log),
    'Opening Orders did not load the orders from GET /api/orders.',
  )
  const orders = hit.response.data
  await page
    .getByText(orders[0].number)
    .filter({ visible: true })
    .first()
    .waitFor({ state: 'visible', timeout: 5000 })
    .catch(() => {
      throw new Error(
        `Order ${orders[0].number} from GET /api/orders did not appear on the page.`,
      )
    })
  return { orders, meta: hit.response.meta ?? {} }
}

async function containerOf(page, order) {
  const row = page
    .locator('tr, [role="row"]')
    .filter({ hasText: order.number })
    .filter({ visible: true })
    .first()
  if (await row.count()) return row
  return page.locator('body')
}

function moneyPattern(amount) {
  const withCents = escapeRe(
    amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  )
  if (Number.isInteger(amount)) {
    const whole = escapeRe(
      amount.toLocaleString('en-US', { maximumFractionDigits: 0 }),
    )
    return new RegExp(`(?:US)?\\$[\\s\\u00A0]?(?:${withCents}|${whole})(?!\\d)`)
  }
  return new RegExp(`(?:US)?\\$[\\s\\u00A0]?${withCents}(?!\\d)`)
}

async function openOrder(page, api, order) {
  const beforeUrl = page.url()
  const logBefore = api.log.length
  const firstProduct = order.items[0].product
  const row = await containerOf(page, order)

  const checkOpened = async (ms = 1800) => {
    const end = Date.now() + ms
    while (Date.now() < end) {
      const productVisible = await page
        .getByText(firstProduct)
        .filter({ visible: true })
        .first()
        .isVisible()
        .catch(() => false)
      if (productVisible) return true
      const detailFetched = api.log
        .slice(logBefore)
        .some(
          (entry) =>
            entry.method === 'GET' &&
            entry.path === `/api/orders/${order.id}` &&
            entry.status === 200,
        )
      if (detailFetched || page.url() !== beforeUrl) {
        const shown = await page
          .getByText(firstProduct)
          .filter({ visible: true })
          .first()
          .waitFor({ state: 'visible', timeout: 3500 })
          .then(
            () => true,
            () => false,
          )
        if (shown) return true
      }
      await page.waitForTimeout(100)
    }
    return false
  }

  const attempts = [
    () =>
      tryClick(
        row.getByRole('link', { name: order.number }),
        row.getByRole('button', { name: order.number }),
      ),
    () =>
      tryClick(
        action(row, /view|show|detail|open|inspect|eye/i),
        row.locator(
          'a[href*="/orders/"], button:has(.anticon-eye), a:has(.anticon-eye)',
        ),
      ),
    () => tryClick(row.getByText(order.number, { exact: true })),
    async () => {
      const openedMenu = await tryClick(
        row.locator(
          '[aria-haspopup="menu"], button:has(.anticon-more), button:has(.anticon-ellipsis)',
        ),
        action(row, /more|action|menu|options/i),
      )
      if (!openedMenu) return false
      const menu = page.locator(
        '[role="menu"], .ant-dropdown-menu, [data-slot="dropdown-menu-content"]',
      )
      return tryClick(action(menu, /view|show|detail|open|edit/i))
    },
  ]

  for (const attempt of attempts) {
    const clicked = await attempt()
    if (clicked && (await checkOpened())) return
  }

  throw new Error(
    `Could not open order ${order.number} from the list to view its items.`,
  )
}

function statusOptionRe(status) {
  return status === 'cancelled'
    ? /^cancell?ed$/i
    : new RegExp(`^${escapeRe(status)}$`, 'i')
}

async function hasStatusControl(page) {
  const controls = page
    .locator(
      'select, [role="combobox"], button[aria-haspopup="listbox"], .ant-select-selector, [role="radio"]',
    )
    .filter({ visible: true })
  if ((await controls.count()) > 0) return true
  const buttons = page
    .getByRole('button', {
      name: /\b(?:pending|paid|shipped|cancell?ed|cancel order)\b/i,
    })
    .filter({ visible: true })
  return (await buttons.count()) > 0
}

async function ensureStatusEditable(page) {
  if (await hasStatusControl(page)) return
  await tryClick(action(page, /\b(?:edit|change status|update status)\b/i))
  await page.waitForTimeout(300)
}

async function chooseStatus(page, targetStatus) {
  await ensureStatusEditable(page)
  const exactRe = statusOptionRe(targetStatus)

  // 1. Native <select>
  const selects = await page.locator('select').filter({ visible: true }).all()
  for (const select of selects) {
    const value = await select
      .evaluate((el, target) => {
        const re =
          target === 'cancelled'
            ? /^cancell?ed$/i
            : new RegExp(`^${target}$`, 'i')
        const opt = [...el.options].find(
          (o) => re.test(o.value.trim()) || re.test(o.textContent.trim()),
        )
        return opt ? opt.value : null
      }, targetStatus)
      .catch(() => null)
    if (value !== null) {
      await select.selectOption(value)
      return
    }
  }

  // 2. Radio button
  const radio = page
    .getByRole('radio', { name: exactRe })
    .filter({ visible: true })
    .first()
  if (await radio.count()) {
    await radio.click({ force: true, timeout: 1500 })
    return
  }

  // 3. Custom select / combobox (Base UI, Radix, MUI, Ant Design)
  const triggers = await page
    .locator(
      '[role="combobox"], button[aria-haspopup="listbox"], .ant-select-selector',
    )
    .filter({ visible: true })
    .all()
  for (const trigger of triggers) {
    const clicked = await trigger.click({ timeout: 1000 }).then(
      () => true,
      () => false,
    )
    if (!clicked) continue
    await page.waitForTimeout(200)
    const option = page
      .getByRole('option', { name: exactRe })
      .or(page.locator('.ant-select-item-option').filter({ hasText: exactRe }))
      .or(page.getByRole('menuitemradio', { name: exactRe }))
      .or(page.getByRole('menuitem', { name: exactRe }))
      .filter({ visible: true })
      .first()
    if (
      await option.waitFor({ state: 'visible', timeout: 800 }).then(
        () => true,
        () => false,
      )
    ) {
      await option.click({ timeout: 1500 })
      return
    }
    await page.keyboard.press('Escape').catch(() => {})
  }

  // 4. Direct status button (e.g. "Paid", "Mark as paid", "Cancel order")
  const btnRe =
    targetStatus === 'cancelled'
      ? /^(?:cancell?ed|cancel order|mark as cancell?ed)$/i
      : new RegExp(
          `^(?:${escapeRe(targetStatus)}|mark as ${escapeRe(targetStatus)})$`,
          'i',
        )
  if (await tryClick(action(page, btnRe))) return

  throw new Error(
    `Could not find a control on the order page to change its status to "${targetStatus}".`,
  )
}

async function findReasonInput(page) {
  const candidates = [
    page.getByRole('textbox', { name: /reason|cancel|why/i }),
    page.getByLabel(/reason|cancel|why/i).and(page.locator('input, textarea')),
    page.getByPlaceholder(/reason|cancel|why/i),
    page.locator(
      'textarea[name*="reason" i], input[name*="reason" i], textarea[id*="reason" i], input[id*="reason" i]',
    ),
    page.locator(
      'main textarea, form textarea, [role="dialog"] textarea, [role="alertdialog"] textarea, .ant-modal textarea',
    ),
  ]
  for (const locator of candidates) {
    // Without what is hidden from everyone: UI SDK mirrors a select's value in such a textarea.
    const visible = locator
      .and(page.locator(':not([aria-hidden=true])'))
      .filter({ visible: true })
      .first()
    if (await visible.count()) return visible
  }
  return null
}

async function waitForReasonInput(page, ms = 2000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    const input = await findReasonInput(page)
    if (input) return input
    await page.waitForTimeout(100)
  }
  return null
}

async function clickSaveIfPresent(page, { forCancel = false } = {}) {
  const words = forCancel
    ? /\b(?:save|update|apply|submit|confirm|change status|cancel order)\b/i
    : /\b(?:save|update|apply|submit|confirm|change status)\b/i
  const scope = page.locator(
    '[role="dialog"], [role="alertdialog"], .ant-modal, form',
  )
  const submit = scope
    .locator('button[type="submit"]')
    .filter({ visible: true })
  const clicked = await tryClick(
    action(scope, words),
    submit,
    action(page.locator('main'), words),
    action(page, words),
  )
  if (clicked) {
    await page.waitForTimeout(200)
    await tryClick(
      confirmation(
        page,
        /^(?:confirm|yes|ok|continue|save|update|cancel order)$/i,
      ),
    )
  }
  return clicked
}

async function hasValidationFeedback(page, reasonInput) {
  // 1. Native HTML5 constraint validation
  if (reasonInput) {
    const nativeMsg = await reasonInput
      .evaluate((el) => el.validationMessage || '')
      .catch(() => '')
    if (nativeMsg.trim()) return true
    const ariaInvalid = await reasonInput
      .getAttribute('aria-invalid')
      .catch(() => null)
    if (ariaInvalid === 'true') return true
  }

  // 2. Explicit error / alert elements
  const errorEls = page
    .locator(
      '[role="alert"], .ant-form-item-explain-error, .MuiFormHelperText-root.Mui-error, [data-slot="field-error"], [data-invalid="true"] [class*="error" i], [class*="error" i], .text-destructive',
    )
    .filter({ visible: true })
  const texts = await errorEls.allInnerTexts().catch(() => [])
  if (
    texts.some((t) =>
      /\b(?:reason|required|must|please|enter|provide|give|empty|missing|invalid|cancel)\b/i.test(
        t,
      ),
    )
  )
    return true

  // 3. Error phrasing anywhere visible on the page
  const body = await page.locator('body').innerText()
  return /(?:give|enter|provide|specify|add)\s+(?:a\s+)?reason|reason\s+(?:is\s+)?(?:required|needed|must|cannot)|cancel(?:lation)?\s+reason\s+(?:is\s+)?required|please\s+.*reason/i.test(
    body,
  )
}

async function checkRowCheckbox(row) {
  const candidates = [
    // By role first: a library may keep a hidden native input beside the control people use.
    row.getByRole('checkbox').first(),
    row.locator('input[type="checkbox"]').first(),
    row.locator('.ant-checkbox-input, .ant-checkbox').first(),
  ]
  for (const box of candidates) {
    if (!(await box.count())) continue
    const clicked = await box.click({ force: true, timeout: 1000 }).then(
      () => true,
      () => false,
    )
    if (clicked) return true
  }
  return false
}

export default {
  id: 'orders',
  title: 'Orders',
  prompt:
    'Add an Orders section to this admin panel, with its own menu entry. The API is in API.md. The list shows each order’s number, customer, total and status. People can select several orders and mark them as shipped at once. Opening an order shows its items on a page of its own, where its status can be changed. Ask for a reason only when the new status is cancelled.',
  api: apiDoc,
  checks: [
    {
      id: 'list',
      label:
        'The Orders menu entry opens the list, with each order’s number, customer and status',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        for (const order of orders.slice(0, 5)) {
          const container = await containerOf(page, order)
          const text = await container.innerText()
          if (!text.includes(order.number))
            throw new Error(
              `Order ${order.number} is missing from the Orders list.`,
            )
          if (!text.includes(order.customer))
            throw new Error(
              `Order ${order.number} does not show its customer (${order.customer}).`,
            )
          if (!new RegExp(`\\b${escapeRe(order.status)}\\b`, 'i').test(text))
            throw new Error(
              `Order ${order.number} does not show its status (${order.status}).`,
            )
        }
      },
    },
    {
      id: 'money',
      label: 'Totals read as dollar amounts, like $1,539.50',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const sample = []
        const big = orders.find((o) => o.total >= 1000)
        if (big) sample.push(big)
        const cents = orders.find(
          (o) => !Number.isInteger(o.total) && !sample.includes(o),
        )
        if (cents) sample.push(cents)
        for (const o of orders) {
          if (sample.length >= 3) break
          if (!sample.includes(o)) sample.push(o)
        }
        for (const order of sample) {
          const container = await containerOf(page, order)
          const text = await container.innerText()
          const pattern = moneyPattern(order.total)
          if (!pattern.test(text))
            throw new Error(
              `Order ${order.number} total (${order.total}) does not read as a dollar amount like $${order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.`,
            )
        }
      },
    },
    {
      id: 'pages',
      label: 'Going to the next page shows other orders',
      async run({ page, api, open }) {
        const { orders: page1 } = await openOrders(page, api, open)
        const beforeVisible = new Set(
          (await page.locator('body').innerText()).match(/SO-\d+/g) ?? [],
        )
        const logBefore = api.log.length
        await nextPage(page)

        const hit = await api
          .waitFor(
            (log) => {
              const entry = lastOrdersResponse(log, logBefore)
              if (!entry) return null
              const ids = new Set(page1.map((o) => o.id))
              return entry.response.data.some((o) => !ids.has(o.id))
                ? entry
                : null
            },
            '',
            2500,
          )
          .catch(() => null)

        if (hit) {
          const page2 = hit.response.data
          const newOrder = page2.find(
            (o) => !page1.some((prev) => prev.id === o.id),
          )
          await page
            .getByText(newOrder.number)
            .filter({ visible: true })
            .first()
            .waitFor({ state: 'visible', timeout: 4000 })
            .catch(() => {
              throw new Error(
                `The next page loaded order ${newOrder.number}, but it did not appear on the page.`,
              )
            })
          const stillShown = await page
            .getByText(page1[0].number)
            .filter({ visible: true })
            .first()
            .isVisible()
            .catch(() => false)
          if (stillShown)
            throw new Error(
              `Going to the next page still shows page 1 order ${page1[0].number}.`,
            )
          return
        }

        // Client-side pagination fallback when all orders were fetched up front
        await page.waitForTimeout(500)
        const afterVisible = new Set(
          (await page.locator('body').innerText()).match(/SO-\d+/g) ?? [],
        )
        const added = [...afterVisible].filter((n) => !beforeVisible.has(n))
        if (!added.length)
          throw new Error(
            'Going to the next page did not show any different orders.',
          )
      },
    },
    {
      id: 'open',
      label: 'Opening an order from the list shows its number and items',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const order = orders.find((o) => o.items.length >= 2) ?? orders[0]
        await openOrder(page, api, order)
        const text = await page.locator('body').innerText()
        if (!text.includes(order.number))
          throw new Error(
            `The order page does not show the order number (${order.number}).`,
          )
        for (const item of order.items) {
          if (!text.includes(item.product))
            throw new Error(
              `The order page does not show item "${item.product}".`,
            )
        }
      },
    },
    {
      id: 'link',
      label:
        'The link of an order’s page opens the same order in another browser',
      async run({ page, api, open, visitor }) {
        const { orders } = await openOrders(page, api, open)
        const listUrl = page.url()
        const order = orders.find((o) => o.items.length >= 2) ?? orders[0]
        await openOrder(page, api, order)
        const orderUrl = page.url()
        if (orderUrl === listUrl)
          throw new Error(
            'Opening an order did not give it its own URL, so it cannot be shared as a link.',
          )

        const logBefore = api.log.length
        const other = await visitor(orderUrl)
        await api.waitFor(
          (log) =>
            log
              .slice(logBefore)
              .some(
                (entry) =>
                  entry.method === 'GET' &&
                  entry.status === 200 &&
                  (entry.path === `/api/orders/${order.id}` ||
                    entry.path === '/api/orders'),
              ),
          `Opening ${orderUrl} in another browser did not load the order from the API.`,
        )
        await other
          .getByText(order.number)
          .filter({ visible: true })
          .first()
          .waitFor({ state: 'visible', timeout: 5000 })
          .catch(() => {
            throw new Error(
              `Opening ${orderUrl} in another browser did not show order ${order.number}.`,
            )
          })
        await other
          .getByText(order.items[0].product)
          .filter({ visible: true })
          .first()
          .waitFor({ state: 'visible', timeout: 4000 })
          .catch(() => {
            throw new Error(
              `Opening ${orderUrl} in another browser did not show the order’s items.`,
            )
          })
      },
    },
    {
      id: 'status',
      label: 'Changing an order’s status on its page saves it',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const order =
          orders.find((o) => o.status === 'pending') ??
          orders.find((o) => o.status !== 'paid') ??
          orders[0]
        const nextStatus = order.status === 'paid' ? 'shipped' : 'paid'
        await openOrder(page, api, order)

        const logBefore = api.log.length
        await chooseStatus(page, nextStatus)

        const savedEarly = await api
          .waitFor(
            (log) =>
              log
                .slice(logBefore)
                .find(
                  (e) =>
                    e.method === 'PATCH' &&
                    e.path === `/api/orders/${order.id}` &&
                    e.status === 200,
                ),
            '',
            600,
          )
          .catch(() => null)

        if (!savedEarly) {
          await clickSaveIfPresent(page)
          await api.waitFor(
            (log) =>
              log
                .slice(logBefore)
                .find(
                  (e) =>
                    e.method === 'PATCH' &&
                    e.path === `/api/orders/${order.id}` &&
                    e.status === 200,
                ),
            `Changing order ${order.number} to "${nextStatus}" did not save via PATCH /api/orders/${order.id}.`,
          )
        }

        const stored = api.db.orders.find((o) => o.id === order.id)
        if (stored.status !== nextStatus)
          throw new Error(
            `Order ${order.number} status in the server is "${stored.status}", expected "${nextStatus}".`,
          )

        const statusRe = new RegExp(`\\b${escapeRe(nextStatus)}\\b`, 'i')
        const end = Date.now() + 4000
        let shown = false
        while (Date.now() < end) {
          const textShown = await page
            .getByText(statusRe)
            .filter({ visible: true })
            .first()
            .isVisible()
            .catch(() => false)
          if (textShown) {
            shown = true
            break
          }
          const selectShown = await page
            .locator('select')
            .filter({ visible: true })
            .evaluateAll(
              (els, target) =>
                els.some((el) => {
                  const opt = el.selectedOptions[0]
                  const re = new RegExp(`\\b${target}\\b`, 'i')
                  return (
                    opt &&
                    (re.test(opt.value) || re.test(opt.textContent ?? ''))
                  )
                }),
              nextStatus,
            )
            .catch(() => false)
          if (selectShown) {
            shown = true
            break
          }
          await page.waitForTimeout(100)
        }
        if (!shown)
          throw new Error(
            `Order ${order.number} was saved as "${nextStatus}", but the page does not show it.`,
          )
      },
    },
    {
      id: 'reason-shown',
      label: 'The reason is asked only when the new status is cancelled',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const order =
          orders.find((o) => o.status === 'pending') ??
          orders.find((o) => o.status !== 'cancelled') ??
          orders[0]
        await openOrder(page, api, order)
        await ensureStatusEditable(page)

        if (await findReasonInput(page))
          throw new Error(
            `A cancellation reason field is visible even though order ${order.number} is "${order.status}".`,
          )

        const otherStatus = order.status === 'paid' ? 'shipped' : 'paid'
        await chooseStatus(page, otherStatus)
        await page.waitForTimeout(250)
        if (await findReasonInput(page))
          throw new Error(
            `A cancellation reason field appeared when changing status to "${otherStatus}".`,
          )

        await chooseStatus(page, 'cancelled')
        const reasonInput = await waitForReasonInput(page, 2500)
        if (!reasonInput)
          throw new Error(
            'No reason field appeared when choosing "cancelled" as the new status.',
          )
      },
    },
    {
      id: 'reason-required',
      label: 'Cancelling without a reason saves nothing and says so',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const order =
          orders.find((o) => o.status === 'pending') ??
          orders.find((o) => o.status !== 'cancelled') ??
          orders[0]
        const originalStatus = order.status
        await openOrder(page, api, order)

        const logBefore = api.log.length
        await chooseStatus(page, 'cancelled')
        const reasonInput = await waitForReasonInput(page, 2500)
        if (!reasonInput)
          throw new Error(
            'No reason field appeared when choosing "cancelled" as the new status.',
          )

        await reasonInput.fill('')
        await clickSaveIfPresent(page, { forCancel: true })
        await page.waitForTimeout(800)

        const stored = api.db.orders.find((o) => o.id === order.id)
        if (stored.status !== originalStatus)
          throw new Error(
            `Order ${order.number} changed to "${stored.status}" even though no cancellation reason was given.`,
          )

        const savedOk = api.log
          .slice(logBefore)
          .some(
            (e) =>
              e.method === 'PATCH' &&
              e.path === `/api/orders/${order.id}` &&
              e.status === 200,
          )
        if (savedOk)
          throw new Error(
            `Cancelling order ${order.number} without a reason succeeded on the server.`,
          )

        if (!(await hasValidationFeedback(page, reasonInput)))
          throw new Error(
            'Cancelling without a reason did not show a message saying a reason is required.',
          )
      },
    },
    {
      id: 'reason-saved',
      label: 'Cancelling with a reason saves both',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const order =
          orders.find((o) => o.status === 'pending') ??
          orders.find((o) => o.status !== 'cancelled') ??
          orders[0]
        const reason = 'Customer requested refund'
        await openOrder(page, api, order)

        const logBefore = api.log.length
        await chooseStatus(page, 'cancelled')
        const reasonInput = await waitForReasonInput(page, 2500)
        if (!reasonInput)
          throw new Error(
            'No reason field appeared when choosing "cancelled" as the new status.',
          )

        await reasonInput.fill(reason)
        await clickSaveIfPresent(page, { forCancel: true })

        await api.waitFor(
          (log) =>
            log
              .slice(logBefore)
              .find(
                (e) =>
                  e.method === 'PATCH' &&
                  e.path === `/api/orders/${order.id}` &&
                  e.status === 200,
              ),
          `Cancelling order ${order.number} with a reason did not save via PATCH /api/orders/${order.id}.`,
        )

        const stored = api.db.orders.find((o) => o.id === order.id)
        if (stored.status !== 'cancelled')
          throw new Error(
            `Order ${order.number} status is "${stored.status}", expected "cancelled".`,
          )
        if (stored.cancel_reason !== reason)
          throw new Error(
            `Order ${order.number} cancel_reason is ${JSON.stringify(stored.cancel_reason)}, expected ${JSON.stringify(reason)}.`,
          )

        const stillOnOrder =
          (await page
            .getByText(order.items[0].product)
            .filter({ visible: true })
            .first()
            .isVisible()
            .catch(() => false)) || page.url().includes(String(order.id))
        if (stillOnOrder) {
          const text = await page.locator('body').innerText()
          const inputVal = await findReasonInput(page)
            .then((el) => (el ? el.inputValue().catch(() => '') : ''))
            .catch(() => '')
          if (!/cancell?ed/i.test(text))
            throw new Error(
              `Order ${order.number} was cancelled, but the page does not show "cancelled".`,
            )
          if (!text.includes(reason) && !inputVal.includes(reason))
            throw new Error(
              `Order ${order.number} saved the cancellation reason, but the page does not show it.`,
            )
        } else {
          const row = await containerOf(page, order)
          const text = await row.innerText()
          if (!/cancell?ed/i.test(text))
            throw new Error(
              `Order ${order.number} was cancelled, but the list does not show "cancelled".`,
            )
        }
      },
    },
    {
      id: 'bulk',
      label:
        'Marking two selected orders as shipped ships exactly those two, and the list shows it',
      async run({ page, api, open }) {
        const { orders } = await openOrders(page, api, open)
        const targets = orders.filter((o) => o.status !== 'shipped').slice(0, 2)
        if (targets.length < 2)
          throw new Error(
            'Could not find two non-shipped orders on the first page to test bulk shipping.',
          )

        const beforeStatuses = new Map(
          api.db.orders.map((o) => [o.id, o.status]),
        )

        for (const order of targets) {
          const row = await containerOf(page, order)
          if (!(await checkRowCheckbox(row)))
            throw new Error(
              `Could not find a selection checkbox for order ${order.number}.`,
            )
        }

        const logBefore = api.log.length
        const shipBtn = action(page, /ship/i).filter({
          hasNot: page.locator('[aria-haspopup="listbox"]'),
        })
        if (!(await tryClick(shipBtn)))
          throw new Error(
            'Selecting two orders did not offer a usable button to mark them as shipped.',
          )

        await page.waitForTimeout(250)
        await tryClick(
          confirmation(
            page,
            /^(?:confirm|yes|ok|continue|ship|mark as shipped)$/i,
          ),
        )

        await api.waitFor((log) => {
          const recent = log.slice(logBefore)
          const bulkPost = recent.some(
            (e) =>
              e.method === 'POST' &&
              e.path === '/api/orders/ship' &&
              e.status >= 200 &&
              e.status < 300,
          )
          const patches = targets.every((t) =>
            recent.some(
              (e) =>
                e.method === 'PATCH' &&
                e.path === `/api/orders/${t.id}` &&
                e.status === 200,
            ),
          )
          return bulkPost || patches
        }, 'Marking two selected orders as shipped did not send POST /api/orders/ship or PATCH /api/orders/:id.')

        const targetIds = new Set(targets.map((t) => t.id))
        for (const order of api.db.orders) {
          if (targetIds.has(order.id)) {
            if (order.status !== 'shipped')
              throw new Error(
                `Selected order ${order.number} is still "${order.status}" on the server instead of "shipped".`,
              )
          } else if (order.status !== beforeStatuses.get(order.id)) {
            throw new Error(
              `Unselected order ${order.number} changed from "${beforeStatuses.get(order.id)}" to "${order.status}".`,
            )
          }
        }

        for (const order of targets) {
          const end = Date.now() + 4000
          let shown = false
          while (Date.now() < end) {
            const row = await containerOf(page, order)
            const text = await row.innerText().catch(() => '')
            if (/\bshipped\b/i.test(text)) {
              shown = true
              break
            }
            await page.waitForTimeout(150)
          }
          if (!shown)
            throw new Error(
              `Order ${order.number} was shipped on the server, but the list still does not show "shipped".`,
            )
        }
      },
    },
  ],
}
