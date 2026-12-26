import type { Formatters } from '@bonyad/ui/lib/locale'

import type { Unit } from './sources'

export function formatUnit(
  value: number,
  unit: Unit | undefined,
  {
    formatMoney,
    formatNumber,
  }: Pick<Formatters, 'formatMoney' | 'formatNumber'>,
): string {
  if (unit === 'money') return formatMoney(value)
  if (unit === 'percent')
    return formatNumber(value, { style: 'percent', maximumFractionDigits: 1 })
  return formatNumber(value)
}
