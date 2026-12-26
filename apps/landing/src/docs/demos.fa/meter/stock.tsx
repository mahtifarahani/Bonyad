import { useLocale } from '@bonyad/ui/locale'
import { Meter, MeterLabel, MeterValue } from '@bonyad/ui/meter'

export default function MeterStock() {
  const { formatNumber } = useLocale()

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Meter value={84} max={100} low={20} high={60} optimum={100}>
        <MeterLabel>موجودی کافی</MeterLabel>
        <MeterValue>
          {formatNumber(84)} / {formatNumber(100)} عدد
        </MeterValue>
      </Meter>
      <Meter value={12} max={100} low={20} high={60} optimum={100}>
        <MeterLabel>موجودی کم</MeterLabel>
        <MeterValue>
          {formatNumber(12)} / {formatNumber(100)} عدد
        </MeterValue>
      </Meter>
    </div>
  )
}
