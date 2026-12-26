import { dateRange } from '@bonyad/ravand/table'
import * as z from 'zod'

export const REPORT_PRESETS = ['30d', '90d', '6m', '12m'] as const
export type ReportPreset = (typeof REPORT_PRESETS)[number]

export const REPORT_METRICS = [
  'revenue',
  'orders',
  'avgOrder',
  'cancelled',
] as const
export type ReportMetric = (typeof REPORT_METRICS)[number]

export const REPORT_RANK_BY = ['products', 'cities'] as const
export type ReportRankBy = (typeof REPORT_RANK_BY)[number]

export const reportsSearch = z.object({
  preset: z.enum(REPORT_PRESETS).optional().catch(undefined),
  range: dateRange().optional().catch(undefined),
  metric: z.enum(REPORT_METRICS).optional().catch(undefined),
  rankBy: z.enum(REPORT_RANK_BY).optional().catch(undefined),
})

export type ReportsSearch = z.infer<typeof reportsSearch>
