import { useLocale } from '@bonyad/ui/locale'

import { formatUnit } from '../format-unit'
import type { Unit } from '../sources'

/** A figure as its unit reads, in the locale around it. */
export function useFormatUnit() {
  const locale = useLocale()
  return (value: number, unit?: Unit) => formatUnit(value, unit, locale)
}
