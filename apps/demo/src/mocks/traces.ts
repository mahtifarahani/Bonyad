import type { LogEntry, TraceSpan } from './db'

/** A step of a request: its name, its share of the time, and what it started. */
type Step = [name: string, share: number, children?: Step[]]

/** What a request of each source and level does. The last step of a failed one is what failed. */
const REQUESTS: Record<string, { name: string; steps: Step[] }> = {
  'orders.info': {
    name: 'POST /orders',
    steps: [
      ['auth.verify', 0.1],
      ['cart.validate', 0.18],
      [
        'db.transaction',
        0.52,
        [
          ['INSERT orders', 0.6],
          ['UPDATE products', 0.4],
        ],
      ],
      ['events.publish', 0.2],
    ],
  },
  'payments.info': {
    name: 'POST /payments/verify',
    steps: [
      ['orders.find', 0.12],
      ['bank.verify', 0.66],
      ['UPDATE orders', 0.22],
    ],
  },
  'payments.error': {
    name: 'POST /payments/verify',
    steps: [
      ['orders.find', 0.04],
      ['bank.verify', 0.96],
    ],
  },
  'auth.info': {
    name: 'POST /auth/login',
    steps: [
      ['users.find', 0.2],
      ['password.verify', 0.55],
      ['session.create', 0.25],
    ],
  },
  'auth.warn': {
    name: 'POST /auth/login',
    steps: [
      ['users.find', 0.08],
      ['password.verify', 0.22],
      ['login.delay', 0.7],
    ],
  },
  'inventory.info': {
    name: 'POST /inventory/sync',
    steps: [
      ['products.find', 0.3],
      ['UPDATE products', 0.7],
    ],
  },
  'inventory.warn': {
    name: 'POST /inventory/sync',
    steps: [
      ['UPDATE products', 0.35],
      ['stock.check', 0.2],
      ['notifications.send', 0.45],
    ],
  },
  'system.info': {
    name: 'job: daily-backup',
    steps: [
      ['db.dump', 0.6],
      ['archive.compress', 0.25],
      ['storage.upload', 0.15],
    ],
  },
  'system.warn': {
    name: 'GET /shipping/rates',
    steps: [
      ['orders.find', 0.02],
      ['courier.request', 0.98],
    ],
  },
  'system.error': {
    name: 'POST /notifications/sms',
    steps: [
      ['template.render', 0.03],
      ['sms.send', 0.97],
    ],
  },
}

/** The steps one after another: the first starts with their parent, the last ends with it. */
function toSpans(steps: Step[], from: number, to: number, path: string) {
  let share = 0
  const at = (part: number) => Math.round(from + (to - from) * part)
  return steps.map(([label, size, children]): TraceSpan => {
    const start = at(share)
    share += size
    const end = at(share)
    const value = `${path}/${label}`
    return {
      value,
      label,
      start,
      duration: end - start,
      ...(children && { children: toSpans(children, start, end, value) }),
    }
  })
}

/** Where the time of a log entry's request went; it adds up to `durationMs`. */
export function traceOf(
  { source, level }: Pick<LogEntry, 'source' | 'level'>,
  durationMs: number,
): TraceSpan[] {
  const { name, steps } = REQUESTS[`${source}.${level}`]
  const children = toSpans(steps, 0, durationMs, name)
  if (level === 'error') children[children.length - 1].failed = true
  return [
    { value: name, label: name, start: 0, duration: durationMs, children },
  ]
}
