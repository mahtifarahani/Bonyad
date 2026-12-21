import type { TrayItem } from '../../shared/protocol.ts'

export type Shot = NonNullable<TrayItem['shot']>

const jobs = new Map<string, Promise<Shot | null>>()
const running = new Set<Promise<Shot | null>>()
const key = (chat: string, ref: string) => `${chat}:${ref}`
const WAIT_MS = 10_000
const KEEP_MS = 120_000

// A message can go out before the screenshot of its selection is ready; the runner picks the result up here.
export function trackSnap(
  chat: string,
  ref: string,
  job: Promise<Shot | null>,
) {
  const k = key(chat, ref)
  jobs.set(k, job)
  running.add(job)
  const expire = () => {
    running.delete(job)
    setTimeout(() => jobs.get(k) === job && jobs.delete(k), KEEP_MS).unref()
  }
  void job.then(expire, expire)
}

const lookup = (chat: string, item: TrayItem) =>
  item.shot ? undefined : jobs.get(key(chat, item.selection[0]?.id ?? ''))

export const hasPendingSnaps = (chat: string, items: TrayItem[] = []) =>
  items.some((item) => {
    const job = lookup(chat, item)
    return !!job && running.has(job)
  })

// Never rejects: a failed or slow snapshot leaves the item without a shot, as before.
export async function attachShots(chat: string, items: TrayItem[] = []) {
  let timer: ReturnType<typeof setTimeout> | undefined
  const deadline = new Promise<null>(
    (resolve) => (timer = setTimeout(resolve, WAIT_MS, null)),
  )
  const shots: { n: number; shot: Shot }[] = []
  await Promise.all(
    items.map(async (item) => {
      const job = lookup(chat, item)
      const shot =
        job && (await Promise.race([job.catch(() => null), deadline]))
      if (shot) shots.push({ n: item.n, shot })
    }),
  )
  clearTimeout(timer)
  return {
    shots,
    items: items.map((item) => {
      const found = shots.find((s) => s.n === item.n)
      return found ? { ...item, shot: found.shot } : item
    }),
  }
}
