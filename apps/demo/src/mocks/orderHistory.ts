import type { Order, OrderEvent, OrderStatus } from './db'

/** What an order went through to reach a status. */
const STEPS: Record<OrderStatus, OrderStatus[]> = {
  pending: ['pending'],
  paid: ['pending', 'paid'],
  shipped: ['pending', 'paid', 'shipped'],
  cancelled: ['pending', 'cancelled'],
}

/** Hours from placing an order to each status, in the seed data. */
const HOURS_AFTER: Record<OrderStatus, number> = {
  pending: 0,
  paid: 2,
  shipped: 26,
  cancelled: 4,
}

const MINUTE = 60_000

/** The history of a seeded order: its own time of the day, and never in the future. */
export function seedHistory(
  index: number,
  { status, createdAt }: Pick<Order, 'status' | 'createdAt'>,
): OrderEvent[] {
  const hour = 9 + (index % 7)
  const minute = (index * 17) % 50
  const placed = new Date(`${createdAt}T00:00:00`).setHours(hour, minute)
  return STEPS[status].map((step, n, steps) => {
    const at = placed + HOURS_AFTER[step] * 60 * MINUTE
    const latest = Date.now() - (steps.length - n) * 10 * MINUTE
    return { status: step, at: new Date(Math.min(at, latest)).toISOString() }
  })
}

/** The history after a save: what happened stays, and a new status is dated now. */
export function nextHistory(
  { status, createdAt }: Pick<Order, 'status' | 'createdAt'>,
  previous?: Order,
): OrderEvent[] {
  const now = new Date()
  const known = (step: OrderStatus) =>
    previous?.history.find((event) => event.status === step)?.at
  const today =
    now.toDateString() === new Date(`${createdAt}T00:00`).toDateString()
  const placed =
    (previous?.createdAt === createdAt && known('pending')) ||
    (today ? now : new Date(`${createdAt}T09:00`)).toISOString()
  // A paid order can be cancelled too: its payment stays in the history.
  const steps =
    status === 'cancelled' && known('paid')
      ? (['pending', 'paid', 'cancelled'] as const)
      : STEPS[status]
  return steps.map((step) => {
    const at = step === 'pending' ? placed : (known(step) ?? now.toISOString())
    return { status: step, at: at > placed ? at : placed }
  })
}
