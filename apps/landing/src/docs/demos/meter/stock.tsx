import { Meter, MeterLabel, MeterValue } from '@bonyad/ui/meter'

export default function MeterStock() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Meter value={84} max={100} low={20} high={60} optimum={100}>
        <MeterLabel>In stock</MeterLabel>
        <MeterValue>84 / 100 units</MeterValue>
      </Meter>
      <Meter value={12} max={100} low={20} high={60} optimum={100}>
        <MeterLabel>Low stock</MeterLabel>
        <MeterValue>12 / 100 units</MeterValue>
      </Meter>
    </div>
  )
}
