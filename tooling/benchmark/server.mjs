// The mock API and the built panel on one port. Each instance has its own data.
//
// The contract is deliberately nobody's default: `page` / `per_page`, `sort` + `order`, `search`,
// `{ data, meta: { total } }`, snake_case fields, and 422 bodies with a `details` list.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const first =
  'Quinn Ada Boris Chen Dalia Emil Farah Goran Hana Igor Jonas Kira Liam Mona Nadia Oskar Petra Rosa Sami Tara'.split(
    ' ',
  )
const last =
  'Abbott Berg Castro Dietrich Evans Fischer Gallo Haddad Ivanov Jensen Keller'.split(
    ' ',
  )
const cities = ['Berlin', 'Lisbon', 'Toronto', 'Oslo']
const faFirst =
  'کیمیا آرش بابک پریسا ترانه جواد حمید خسرو داریوش رضا زهرا سارا شیرین علی فرهاد مریم نیما هاله یاسمن بهار'.split(
    ' ',
  )
const faLast =
  'احمدی بهرامی تهرانی جعفری حسینی رحیمی سلطانی شریفی صادقی کریمی موسوی'.split(
    ' ',
  )
const faCities = ['تهران', 'شیراز', 'تبریز', 'اصفهان']

const day = (n) => new Date(Date.UTC(2026, 10, 30) - n * 86_400_000)

function seed(locale) {
  const fa = locale === 'fa'
  const customers = Array.from({ length: 57 }, (_, i) => ({
    id: 101 + i,
    // 20 and 11 share no factor, so every name is different.
    name: `${(fa ? faFirst : first)[i % 20]} ${(fa ? faLast : last)[i % 11]}`,
    email: `${first[i % 20]}.${last[i % 11]}@example.com`.toLowerCase(),
    city: (fa ? faCities : cities)[i % 4],
    status: i % 3 === 2 ? 'blocked' : 'active',
    credit: 1_250_000 + i * 175_000,
    member_since: day(i * 9)
      .toISOString()
      .slice(0, 10),
  }))
  const statuses = ['pending', 'paid', 'shipped', 'cancelled']
  const orders = Array.from({ length: 43 }, (_, i) => {
    const items = Array.from({ length: 1 + (i % 3) }, (__, n) => ({
      product: ['Walnut desk', 'Reading lamp', 'Office chair', 'Bookshelf'][
        (i + n) % 4
      ],
      quantity: 1 + ((i + n) % 3),
      unit_price: [1450, 89.5, 320, 210][(i + n) % 4],
    }))
    const status = statuses[i % 4]
    return {
      id: 501 + i,
      number: `SO-${2001 + i}`,
      customer: customers[i].name,
      status,
      cancel_reason: status === 'cancelled' ? 'Out of stock' : null,
      total: items.reduce((sum, x) => sum + x.quantity * x.unit_price, 0),
      created_at: day(i * 2).toISOString(),
      items,
    }
  })
  return { customers, orders }
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

const invalid = (details) => ({
  status: 422,
  body: { message: 'The data is not valid.', details },
})
const notFound = { status: 404, body: { message: 'Not found.' } }

function list(rows, query, searchIn) {
  let out = rows
  const search = query.search?.trim().toLowerCase()
  if (search)
    out = out.filter((row) =>
      searchIn.some((key) => row[key].toLowerCase().includes(search)),
    )
  if (query.status) out = out.filter((row) => row.status === query.status)
  if (query.sort && rows[0] && query.sort in rows[0]) {
    const sign = query.order === 'desc' ? -1 : 1
    out = out.toSorted((a, b) => {
      const [x, y] = [a[query.sort], b[query.sort]]
      return (typeof x === 'number' ? x - y : String(x).localeCompare(y)) * sign
    })
  }
  const perPage = Math.min(Math.max(Number(query.per_page) || 10, 1), 100)
  const page = Math.max(Number(query.page) || 1, 1)
  return {
    status: 200,
    body: {
      data: out.slice((page - 1) * perPage, page * perPage),
      meta: { total: out.length, page, per_page: perPage },
    },
  }
}

function customerErrors(db, body, id) {
  const details = []
  const has = (key) => id === undefined || key in body
  if (has('name') && !String(body.name ?? '').trim())
    details.push({ field: 'name', message: 'Name is required.' })
  if (has('email')) {
    const email = String(body.email ?? '').toLowerCase()
    if (!/^\S+@\S+\.\S+$/.test(email))
      details.push({ field: 'email', message: 'Email is not valid.' })
    else if (db.customers.some((c) => c.email === email && c.id !== id))
      details.push({
        field: 'email',
        message: 'Another customer already uses this email.',
      })
  }
  if ('status' in body && !['active', 'blocked'].includes(body.status))
    details.push({ field: 'status', message: 'Status is not valid.' })
  if (
    body.member_since != null &&
    !/^\d{4}-\d{2}-\d{2}$/.test(body.member_since)
  )
    details.push({
      field: 'member_since',
      message: 'Member since must be a date like 2026-11-30.',
    })
  if (body.credit != null && typeof body.credit !== 'number')
    details.push({ field: 'credit', message: 'Credit must be a number.' })
  return details
}

const pick = (body, keys) =>
  Object.fromEntries(keys.filter((k) => k in body).map((k) => [k, body[k]]))

function handle(db, method, path, query, body) {
  const [, resource, key, extra] =
    /^\/api\/(customers|orders)(?:\/([^/]+))?(\/.*)?$/.exec(path) ?? []
  if (!resource || extra) return notFound
  const rows = db[resource]

  if (resource === 'orders' && key === 'ship' && method === 'POST') {
    const ids = body?.ids
    if (!Array.isArray(ids) || !ids.length)
      return invalid([{ field: 'ids', message: 'Choose at least one order.' }])
    for (const row of rows)
      if (ids.map(Number).includes(row.id)) {
        row.status = 'shipped'
        row.cancel_reason = null
      }
    return { status: 204 }
  }

  if (key === undefined) {
    if (method === 'GET')
      return list(
        rows,
        query,
        resource === 'customers' ? ['name', 'email'] : ['number', 'customer'],
      )
    if (method !== 'POST' || resource !== 'customers')
      return { status: 405, body: { message: 'Not allowed.' } }
    const details = customerErrors(db, body ?? {})
    if (details.length) return invalid(details)
    const row = {
      id: Math.max(...rows.map((r) => r.id)) + 1,
      city: '',
      status: 'active',
      credit: 0,
      member_since: '2026-12-01',
      ...pick(body, [
        'name',
        'email',
        'city',
        'status',
        'credit',
        'member_since',
      ]),
    }
    rows.unshift(row)
    return { status: 201, body: { data: row } }
  }

  const row = rows.find((r) => String(r.id) === key)
  if (!row) return notFound
  if (method === 'GET') return { status: 200, body: { data: row } }
  if (method === 'DELETE' && resource === 'customers') {
    rows.splice(rows.indexOf(row), 1)
    return { status: 204 }
  }
  if (method === 'PATCH') {
    if (resource === 'customers') {
      const details = customerErrors(db, body ?? {}, row.id)
      if (details.length) return invalid(details)
      Object.assign(
        row,
        pick(body, [
          'name',
          'email',
          'city',
          'status',
          'credit',
          'member_since',
        ]),
      )
      return { status: 200, body: { data: row } }
    }
    const next = { ...row, ...pick(body ?? {}, ['status', 'cancel_reason']) }
    if (!['pending', 'paid', 'shipped', 'cancelled'].includes(next.status))
      return invalid([{ field: 'status', message: 'Status is not valid.' }])
    if (next.status !== 'cancelled') next.cancel_reason = null
    else if (!String(next.cancel_reason ?? '').trim())
      return invalid([
        { field: 'cancel_reason', message: 'Give a reason for cancelling.' },
      ])
    Object.assign(row, next)
    return { status: 200, body: { data: row } }
  }
  return { status: 405, body: { message: 'Not allowed.' } }
}

/** Serves `dist` and the API. `locale` picks the names in the data: 'en' or 'fa'. */
export async function serve(dist, locale = 'en') {
  const db = seed(locale)
  const log = []
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost')
    if (url.pathname.startsWith('/api')) {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      let body
      try {
        body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : undefined
      } catch {
        body = undefined
      }
      const query = Object.fromEntries(url.searchParams)
      const result = handle(db, req.method, url.pathname, query, body)
      log.push({
        method: req.method,
        path: url.pathname,
        query,
        body,
        status: result.status,
        response: structuredClone(result.body),
      })
      res.writeHead(result.status, { 'content-type': 'application/json' })
      return res.end(result.body ? JSON.stringify(result.body) : undefined)
    }
    // A single-page app: any other address is index.html.
    let file = join(dist, normalize(decodeURIComponent(url.pathname)))
    if (
      !file.startsWith(dist) ||
      !existsSync(file) ||
      statSync(file).isDirectory()
    )
      file = join(dist, 'index.html')
    // Relative asset paths (`base: './'`) break below the first level, so those still resolve.
    const asset = /\/(assets\/[^/]+)$/.exec(url.pathname)
    if (asset && existsSync(join(dist, asset[1]))) file = join(dist, asset[1])
    res.writeHead(200, {
      'content-type': mime[extname(file)] ?? 'application/octet-stream',
    })
    res.end(readFileSync(file))
  })
  await new Promise((done) => {
    server.listen(0, '127.0.0.1', done)
  })
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    log,
    db,
    async waitFor(fn, message, ms = 6000) {
      const end = Date.now() + ms
      for (;;) {
        const found = fn(log)
        if (found) return found
        if (Date.now() > end) throw new Error(message)
        await new Promise((done) => {
          setTimeout(done, 50)
        })
      }
    },
    close: () =>
      new Promise((done) => {
        server.closeAllConnections()
        server.close(done)
      }),
  }
}
