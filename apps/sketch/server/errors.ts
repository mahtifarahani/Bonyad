export const PLAN_RECORDED =
  'A plan is already recorded for this turn; follow it without recording it again.'

export class ToolError extends Error {
  override name = 'ToolError'
}
