import { Button } from '@bonyad/ui/button'
import { Input } from '@bonyad/ui/input'
import { Tour } from '@bonyad/ui/tour'
import { useState } from 'react'

const steps = [
  {
    title: 'Welcome to your shop',
    description: 'See the main parts of this page in a minute.',
  },
  {
    target: '[data-tour="search"]',
    title: 'Find an order',
    description: 'Search by order number or customer.',
  },
  {
    target: '[data-tour="new-order"]',
    title: 'Add an order',
    description: 'Record phone orders here.',
  },
]

export default function TourBasic() {
  const [open, setOpen] = useState(false)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        data-tour="search"
        aria-label="Search orders"
        placeholder="Search orders"
        className="w-48"
      />
      <Button data-tour="new-order">New order</Button>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Show me around
      </Button>
      <Tour steps={steps} open={open} onOpenChange={setOpen} />
    </div>
  )
}
