import { useId, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { DatePicker } from '@bonyad/ui/date-picker'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@bonyad/ui/dialog'
import { Field, FieldLabel } from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import {
  IconArrowRight,
  IconCheck,
  IconExternalLink,
  IconLock,
  IconSearch,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { useI18n } from '../i18n/context'

type OrderStatus = 'all' | 'paid' | 'pending' | 'cancelled'

const SAMPLE_ORDERS = [
  { id: 'ORD-1042', customerIndex: 0, total: 4850, status: 'paid' as const },
  {
    id: 'ORD-1043',
    customerIndex: 1,
    total: 1290,
    status: 'pending' as const,
  },
  { id: 'ORD-1044', customerIndex: 2, total: 8400, status: 'paid' as const },
  {
    id: 'ORD-1045',
    customerIndex: 3,
    total: 920,
    status: 'cancelled' as const,
  },
] as const

type Order = { title?: string; price: number | null }

function SharedOrderForm({
  order,
  onChange,
  onDone,
}: {
  order: Order
  onChange: (order: Order) => void
  onDone?: () => void
}) {
  const { copy } = useI18n()
  const { locale } = useLocale()
  const formCopy = copy.workflow.sharedForm
  const id = useId()
  const [saved, setSaved] = useState<Order>()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSaved(order)
        onDone?.()
      }}
      className="space-y-4"
    >
      <Field>
        <FieldLabel htmlFor={id + '-title'}>
          {formCopy.orderTitleLabel}
        </FieldLabel>
        <Input
          id={id + '-title'}
          value={order.title ?? formCopy.orderTitleDefault}
          onChange={(e) => {
            onChange({ ...order, title: e.target.value })
          }}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={id + '-price'}>{formCopy.amountLabel}</FieldLabel>
        <MoneyInput
          id={id + '-price'}
          key={locale}
          value={order.price}
          onValueChange={(price) => onChange({ ...order, price })}
        />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {saved === order ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <IconCheck className="size-3.5" />
            {formCopy.saved}
          </span>
        ) : (
          <span dir="ltr" className="text-xs text-muted-foreground">
            OrderForm.tsx
          </span>
        )}
        <Button type="submit" size="sm">
          {formCopy.saveChanges}
        </Button>
      </div>
    </form>
  )
}

export function WorkflowSection() {
  const { copy } = useI18n()
  const { locale, formatMoney, formatDigits } = useLocale()
  const wf = copy.workflow
  const [activeStep, setActiveStep] = useState(0)
  const [admin, setAdmin] = useState(false)
  const guide = [
    '/docs/lists',
    '/docs/persian',
    '/docs/forms',
    '/docs/recipes/denied',
  ][activeStep]

  const [deliveryDate, setDeliveryDate] = useState<string | null>('2026-12-21')
  const [invoiceAmount, setInvoiceAmount] = useState<number | null>(127500)

  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [order, setOrder] = useState<Order>({ price: 48500 })
  const [draft, setDraft] = useState<Order | null>(null)

  const filteredOrders = SAMPLE_ORDERS.filter((row) => {
    const matchesStatus = statusFilter === 'all' || row.status === statusFilter
    const q = searchQuery.trim().toLowerCase()
    const customerName = wf.orders.customers[row.customerIndex]
    const matchesQuery =
      !q ||
      row.id.toLowerCase().includes(q) ||
      customerName.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  const queryParams = new URLSearchParams()
  if (statusFilter !== 'all') queryParams.set('status', statusFilter)
  if (searchQuery.trim()) queryParams.set('q', searchQuery.trim())
  queryParams.set('page', '1')
  const previewUrl = `/orders?${queryParams.toString()}`

  return (
    <section id="workflow" className="border-b py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="kicker mb-4">{copy.nav.workflow}</p>
            <h2 className="section-title">{wf.title}</h2>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {wf.subtitle}
            </p>

            <div className="mt-8 divide-y divide-border border-y border-border">
              {wf.steps.map((step, index) => {
                const isActive = index === activeStep
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveStep(index)}
                    aria-pressed={isActive}
                    className={cn(
                      'w-full py-4 text-start transition-colors',
                      isActive
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <span className="flex items-center justify-between gap-4">
                      <span className="text-base font-semibold">
                        {step.title}
                      </span>
                      <span
                        className={cn(
                          'font-mono text-xs font-semibold',
                          isActive ? 'text-primary' : 'text-muted-foreground',
                        )}
                      >
                        {formatDigits(step.num)}
                      </span>
                    </span>
                    {isActive && (
                      <span className="mt-2.5 block space-y-2.5">
                        <span className="block text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </span>
                        <Badge
                          variant="outline"
                          dir="ltr"
                          className="font-mono text-[11px]"
                        >
                          {step.tag}
                        </Badge>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="preview-pane rounded-2xl border border-primary/20 p-2 sm:p-5">
              <div className="rounded-xl border bg-card p-3 shadow-md sm:p-6">
                {activeStep === 0 && (
                  <div className="space-y-4">
                    {/* Live URL bar */}
                    <div
                      dir="ltr"
                      className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 font-mono text-xs"
                    >
                      <span className="size-2 shrink-0 rounded-full bg-primary" />
                      <span
                        className="truncate text-muted-foreground"
                        title={previewUrl}
                      >
                        <strong className="font-semibold text-foreground">
                          {previewUrl}
                        </strong>
                      </span>
                    </div>

                    {/* Filter controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="relative min-w-44 flex-1">
                        <IconSearch className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                          aria-label={wf.orders.searchLabel}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={wf.orders.searchPlaceholder}
                          className="h-9 ps-9 text-xs"
                        />
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {(['all', 'paid', 'pending', 'cancelled'] as const).map(
                          (st) => (
                            <Button
                              key={st}
                              type="button"
                              size="xs"
                              variant={
                                statusFilter === st ? 'default' : 'outline'
                              }
                              aria-pressed={statusFilter === st}
                              onClick={() => setStatusFilter(st)}
                            >
                              {wf.orders.statuses[st]}
                            </Button>
                          ),
                        )}
                      </div>
                    </div>

                    {/* Mini table */}
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-start text-xs whitespace-nowrap">
                        <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                          <tr>
                            <th className="hidden px-3 py-2.5 text-start font-medium sm:table-cell">
                              {wf.orders.columns.id}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {wf.orders.columns.customer}
                            </th>
                            <th className="hidden px-3 py-2.5 text-start font-medium min-[30rem]:table-cell">
                              {wf.orders.columns.total}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {wf.orders.columns.status}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredOrders.map((row) => (
                            <tr key={row.id} className="hover:bg-muted/30">
                              <td
                                dir="ltr"
                                className="hidden px-3 py-2.5 font-mono text-muted-foreground sm:table-cell"
                              >
                                {row.id}
                              </td>
                              <td className="px-3 py-2.5 font-medium">
                                {wf.orders.customers[row.customerIndex]}
                              </td>
                              <td className="hidden px-3 py-2.5 min-[30rem]:table-cell">
                                {formatMoney(row.total)}
                              </td>
                              <td className="px-3 py-2.5">
                                <Badge
                                  variant={
                                    row.status === 'paid'
                                      ? 'default'
                                      : row.status === 'cancelled'
                                        ? 'destructive'
                                        : 'secondary'
                                  }
                                >
                                  {wf.orders.statuses[row.status]}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                          {filteredOrders.length === 0 && (
                            <tr>
                              <td
                                colSpan={4}
                                className="px-3 py-6 text-center text-muted-foreground"
                              >
                                {wf.orders.empty}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold">
                          {wf.inputs.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {wf.inputs.subtitle}
                        </p>
                      </div>
                      <Badge variant="secondary" dir="ltr">
                        @bonyad/ui
                      </Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="wf-date">
                          {wf.inputs.dateLabel}
                        </FieldLabel>
                        <DatePicker
                          id="wf-date"
                          className="w-full"
                          value={deliveryDate}
                          onValueChange={setDeliveryDate}
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="wf-money">
                          {wf.inputs.amountLabel}
                        </FieldLabel>
                        <MoneyInput
                          id="wf-money"
                          key={locale}
                          value={invoiceAmount}
                          onValueChange={setInvoiceAmount}
                        />
                      </Field>
                    </div>

                    <div
                      dir="ltr"
                      className="rounded-lg border border-border bg-muted/50 p-3.5 font-mono text-xs wrap-anywhere text-foreground"
                    >
                      <div className="mb-1 text-[11px] text-muted-foreground">
                        {'// API payload'}
                      </div>
                      {`{ "deliveryDate": ${JSON.stringify(deliveryDate)}, "amount": ${invoiceAmount} }`}
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold">
                          {wf.sharedForm.title}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {wf.sharedForm.subtitle}
                        </p>
                      </div>

                      <Dialog
                        open={draft !== null}
                        onOpenChange={(open) => setDraft(open ? order : null)}
                      >
                        <DialogTrigger
                          render={
                            <Button variant="outline" size="sm">
                              <IconExternalLink data-icon="inline-start" />
                              {wf.sharedForm.quickEdit}
                            </Button>
                          }
                        />
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>
                              {wf.sharedForm.dialogTitle}
                            </DialogTitle>
                            <DialogDescription>
                              {wf.sharedForm.dialogDescription}
                            </DialogDescription>
                          </DialogHeader>
                          <SharedOrderForm
                            order={draft ?? order}
                            onChange={setDraft}
                            onDone={() => {
                              if (draft) setOrder(draft)
                              setDraft(null)
                            }}
                          />
                          <DialogFooter showCloseButton />
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/25 p-4">
                      <SharedOrderForm order={order} onChange={setOrder} />
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        {wf.permissions.userRole}
                      </h3>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant={admin ? 'ghost' : 'secondary'}
                          aria-pressed={!admin}
                          onClick={() => setAdmin(false)}
                        >
                          {wf.permissions.viewer}
                        </Button>
                        <Button
                          size="sm"
                          variant={admin ? 'secondary' : 'ghost'}
                          aria-pressed={admin}
                          onClick={() => setAdmin(true)}
                        >
                          {wf.permissions.admin}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 border-y py-4 text-sm">
                      <span className="me-auto text-muted-foreground">
                        {wf.permissions.menu}
                      </span>
                      <Badge variant="outline">{wf.permissions.orders}</Badge>
                      <Badge variant="outline">
                        {wf.permissions.customers}
                      </Badge>
                      {admin && <Badge>{wf.permissions.reports}</Badge>}
                    </div>
                    <p dir="ltr" className="font-mono text-sm">
                      /reports · reports.read
                    </p>
                    <output className="flex items-center gap-2 rounded-lg bg-muted p-4 text-sm">
                      {admin ? (
                        <IconCheck className="size-5 shrink-0 text-primary" />
                      ) : (
                        <IconLock className="size-5 shrink-0" />
                      )}
                      {admin ? wf.permissions.available : wf.permissions.denied}
                    </output>
                  </div>
                )}
              </div>
            </div>
            <Link
              to={guide}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              {wf.viewImplementation}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
