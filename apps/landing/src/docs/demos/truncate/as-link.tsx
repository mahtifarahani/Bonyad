import { Truncate } from '@bonyad/ui/truncate'

const ORDER_TITLE =
  'Order 20261201: express delivery of office equipment to the main branch'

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
