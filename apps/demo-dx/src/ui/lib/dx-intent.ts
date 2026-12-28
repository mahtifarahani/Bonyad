const INTENTS = {
  primary: 'brand',
  secondary: 'neutral',
  success: 'success',
  warning: 'warning',
  info: 'info',
  destructive: 'danger',
} as const

/** Bonyad's `color` as DX's `intent` (DX puts it in `data-intent` and swaps the tokens there). */
export const intentOf = (color: keyof typeof INTENTS | undefined) =>
  color && INTENTS[color]
