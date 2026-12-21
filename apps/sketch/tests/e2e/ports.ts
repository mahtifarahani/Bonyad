const DEFAULT_BASE = 6031
const BLOCK_WIDTH = 39
const RESERVED = [6070, 6071, 6080, 6081, 6086, 6087, 6090, 6091]

export function e2ePort(
  defaultPort: number,
  base = process.env.SKETCH_E2E_PORT_BASE,
): number {
  const start = Number(base ?? DEFAULT_BASE)
  if (
    !Number.isInteger(start) ||
    start < 1024 ||
    start + BLOCK_WIDTH > 65536 ||
    RESERVED.some((port) => port >= start && port < start + BLOCK_WIDTH)
  )
    throw new Error(
      'SKETCH_E2E_PORT_BASE must select a valid, unreserved 39-port block',
    )
  const offset = defaultPort - DEFAULT_BASE
  if (!Number.isInteger(offset) || offset < 0 || offset >= BLOCK_WIDTH)
    throw new Error(`e2e port ${defaultPort} is outside the default block`)
  return start + offset
}
