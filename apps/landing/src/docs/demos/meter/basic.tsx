import { Meter, MeterLabel, MeterValue } from '@bonyad/ui/meter'

export default function MeterBasic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Meter value={42} low={60} high={85} optimum={0}>
        <MeterLabel>Storage used</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter value={74} low={60} high={85} optimum={0}>
        <MeterLabel>API quota</MeterLabel>
        <MeterValue />
      </Meter>
      <Meter value={92} low={60} high={85} optimum={0}>
        <MeterLabel>Memory usage</MeterLabel>
        <MeterValue />
      </Meter>
    </div>
  )
}
