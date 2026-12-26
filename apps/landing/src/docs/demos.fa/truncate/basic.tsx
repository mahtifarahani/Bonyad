import { Truncate } from '@bonyad/ui/truncate'

export default function TruncateBasic() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Truncate className="max-w-56 text-sm">
        تهران، خیابان ولیعصر، نرسیده به میدان ونک، پلاک ۱۲۳۴، طبقه سوم
      </Truncate>
      <Truncate className="max-w-56 text-sm text-muted-foreground">
        متن کوتاه بدون تولتیپ
      </Truncate>
    </div>
  )
}
