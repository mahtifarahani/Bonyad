import type { RequestHandler } from 'msw'

// Auto-register every handler file in this folder so adding a mock module needs no barrel edit.
const modules = import.meta.glob<Record<string, RequestHandler[]>>(
  ['./*.ts', '!./index.ts'],
  { eager: true },
)

export const handlers: RequestHandler[] = Object.values(modules).flatMap(
  (mod) => Object.values(mod).flat(),
)
