import * as z from 'zod'

/** Available workspaces / branches carried across pages in the URL. */
export const WORKSPACES = ['tehran', 'isfahan', 'shiraz'] as const
export type WorkspaceId = (typeof WORKSPACES)[number]

/**
 * Layout-level URL contract (`routes/(app)/__layout.tsx`).
 * Paired with `retainSearchParams(['workspace'])`, the active workspace stays in the URL
 * on every page inside the protected shell and resets cleanly when set to `undefined`.
 */
export const workspaceSearch = z.object({
  workspace: z.enum(WORKSPACES).optional().catch(undefined),
})

export type WorkspaceSearch = z.infer<typeof workspaceSearch>
