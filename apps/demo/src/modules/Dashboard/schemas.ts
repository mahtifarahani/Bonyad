import * as z from 'zod'

export const DASHBOARD_RANGES = ['30d', '6m', '12m'] as const

export const dashboardSearch = z.object({
  range: z.enum(DASHBOARD_RANGES).optional().catch(undefined),
})

export type DashboardSearch = z.infer<typeof dashboardSearch>
