import { RequestHandler } from 'msw'

// Auto-register every handler file in this folder so adding a mock module needs no barrel edit.
// A file may export its data too: only MSW handlers (or lists of them) are registered.
const modules = import.meta.glob<Record<string, unknown>>(
  ['./*.ts', '!./index.ts'],
  { eager: true },
)

export const handlers = Object.values(modules)
  .flatMap((mod) => Object.values(mod).flat())
  .filter((value) => value instanceof RequestHandler)
