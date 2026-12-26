import { Truncate } from '@bonyad/ui/truncate'

const ORDER_TITLE =
  'سفارش شماره ۱۴۰۵۰۹۱۲ — ارسال فوری تجهیزات اداری به شعبه مرکزی تهران'

export default function TruncateAsLink() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Truncate
        render={
          <a
            href="#order-details"
            aria-label={ORDER_TITLE}
            onClick={(event) => event.preventDefault()}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          />
        }
        side="bottom"
        className="max-w-56"
      >
        {ORDER_TITLE}
      </Truncate>
    </div>
  )
}
