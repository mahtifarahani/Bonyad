import { Truncate } from '@bonyad/ui/truncate'

export default function TruncateBasic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Truncate className="max-w-56 text-sm">
        1234 Market Street, Suite 300, San Francisco, CA 94103
      </Truncate>
      <Truncate className="max-w-56 text-sm text-muted-foreground">
        Short text, no tooltip
      </Truncate>
    </div>
  )
}
