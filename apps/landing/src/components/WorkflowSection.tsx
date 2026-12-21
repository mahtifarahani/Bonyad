import { useId, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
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
import { MoneyInput } from '@bonyad/ui/money-input'
import {
  IconCheck,
  IconExternalLink,
  IconSearch,
  IconArrowRight,
  IconLock,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { copy, type Locale } from '../content/copy'
import { DeliveryDate } from './DeliveryDate'

interface WorkflowSectionProps {
  locale: Locale
}

type OrderStatus = 'all' | 'paid' | 'pending' | 'cancelled'

const SAMPLE_ORDERS = [
  {
    id: 'ORD-1042',
    customerFa: 'پارس‌تک پردازش',
    customerEn: 'ParsTech Systems',
    totalFa: '۴,۸۵۰,۰۰۰ تومان',
    totalEn: '4,850,000 IRT',
    status: 'paid' as const,
  },
  {
    id: 'ORD-1043',
    customerFa: 'نگارستان دیجیتال',
    customerEn: 'Negarestan Digital',
    totalFa: '۱,۲۹۰,۰۰۰ تومان',
    totalEn: '1,290,000 IRT',
    status: 'pending' as const,
  },
  {
    id: 'ORD-1044',
    customerFa: 'فروشگاه آوا',
    customerEn: 'Ava Commerce',
    totalFa: '۸,۴۰۰,۰۰۰ تومان',
    totalEn: '8,400,000 IRT',
    status: 'paid' as const,
  },
  {
    id: 'ORD-1045',
    customerFa: 'استودیو رها',
    customerEn: 'Raha Studio',
    totalFa: '۹۲۰,۰۰۰ تومان',
    totalEn: '920,000 IRT',
    status: 'cancelled' as const,
  },
]

type Order = { title?: string; price: number | null }

function SharedOrderForm({
  locale,
  order,
  onChange,
  onDone,
}: {
  locale: Locale
  order: Order
  onChange: (order: Order) => void
  onDone?: () => void
}) {
  const isFa = locale === 'fa'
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
          {isFa ? 'عنوان سفارش' : 'Order Title'}
        </FieldLabel>
        <Input
          id={id + '-title'}
          value={
            order.title ?? (isFa ? 'اشتراک سازمانی سالانه' : 'Annual team plan')
          }
          onChange={(e) => {
            onChange({ ...order, title: e.target.value })
          }}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor={id + '-price'}>
          {isFa ? 'مبلغ' : 'Amount'}
        </FieldLabel>
        <MoneyInput
          id={id + '-price'}
          key={locale}
          locale={isFa ? 'fa-IR' : 'en-US'}
          value={order.price}
          onValueChange={(price) => onChange({ ...order, price })}
          unit={isFa ? 'تومان' : 'IRT'}
        />
      </Field>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {saved === order ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <IconCheck className="size-3.5" />
            {isFa ? 'ذخیره شد' : 'Saved'}
          </span>
        ) : (
          <span dir="ltr" className="text-xs text-muted-foreground">
            OrderForm.tsx
          </span>
        )}
        <Button type="submit" size="sm">
          {isFa ? 'ذخیره تغییرات' : 'Save Changes'}
        </Button>
      </div>
    </form>
  )
}

export function WorkflowSection({ locale }: WorkflowSectionProps) {
  const t = copy[locale]
  const isFa = locale === 'fa'
  const [activeStep, setActiveStep] = useState(0)
  const [admin, setAdmin] = useState(false)
  const guide = [
    '/docs/lists',
    '/docs/persian',
    '/docs/forms',
    '/docs/recipes/denied',
  ][activeStep]

  const [deliveryDate, setDeliveryDate] = useState<string | null>('2026-12-21')
  const [invoiceAmount, setInvoiceAmount] = useState<number | null>(12750000)

  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [order, setOrder] = useState<Order>({ price: 4850000 })
  const [draft, setDraft] = useState<Order | null>(null)

  const filteredOrders = SAMPLE_ORDERS.filter((row) => {
    const matchesStatus = statusFilter === 'all' || row.status === statusFilter
    const q = searchQuery.trim().toLowerCase()
    const matchesQuery =
      !q ||
      row.id.toLowerCase().includes(q) ||
      row.customerFa.includes(q) ||
      row.customerEn.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  const queryParams = new URLSearchParams()
  if (statusFilter !== 'all') queryParams.set('status', statusFilter)
  if (searchQuery.trim()) queryParams.set('q', searchQuery.trim())
  queryParams.set('page', '1')
  const previewUrl = `/orders?${queryParams.toString()}`

  const statusLabel = (s: OrderStatus) => {
    if (isFa) {
      return s === 'all'
        ? 'همه'
        : s === 'paid'
          ? 'پرداخت‌شده'
          : s === 'pending'
            ? 'در انتظار'
            : 'لغو‌شده'
    }
    return s === 'all'
      ? 'All'
      : s === 'paid'
        ? 'Paid'
        : s === 'pending'
          ? 'Pending'
          : 'Cancelled'
  }

  return (
    <section id="workflow" className="border-b py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="kicker mb-4">{t.nav.workflow}</p>
            <h2 className="section-title">{t.workflow.title}</h2>
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t.workflow.subtitle}
            </p>

            <div className="mt-8 divide-y divide-border border-y border-border">
              {t.workflow.steps.map((step, index) => {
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
                        {step.num}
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
                      <span className="size-2 rounded-full bg-primary" />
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
                          aria-label={isFa ? 'جست‌وجوی سفارش' : 'Search orders'}
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={
                            isFa
                              ? 'جستجوی سفارش یا مشتری...'
                              : 'Search orders...'
                          }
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
                              {statusLabel(st)}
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
                              {isFa ? 'شناسه' : 'ID'}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {isFa ? 'مشتری' : 'Customer'}
                            </th>
                            <th className="hidden px-3 py-2.5 text-start font-medium min-[30rem]:table-cell">
                              {isFa ? 'مبلغ' : 'Total'}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {isFa ? 'وضعیت' : 'Status'}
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
                                {isFa ? row.customerFa : row.customerEn}
                              </td>
                              <td className="hidden px-3 py-2.5 min-[30rem]:table-cell">
                                {isFa ? row.totalFa : row.totalEn}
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
                                  {statusLabel(row.status)}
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
                                {isFa ? 'موردی پیدا نشد' : 'No matching orders'}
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
                          {isFa ? 'کنترل‌های بومی فارسی' : 'Order details'}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {isFa
                            ? 'خروجی استاندارد ISO و عدد خالص برای API و Zod'
                            : 'Dates and amounts ready for your API'}
                        </p>
                      </div>
                      <Badge variant="secondary">@bonyad/ui</Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="wf-date">
                          {isFa ? 'انتخاب تاریخ جلالی' : 'Delivery date'}
                        </FieldLabel>
                        <DeliveryDate
                          locale={locale}
                          id="wf-date"
                          value={deliveryDate}
                          onValueChange={setDeliveryDate}
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="wf-money">
                          {isFa ? 'مبلغ فاکتور' : 'Invoice amount'}
                        </FieldLabel>
                        <MoneyInput
                          id="wf-money"
                          key={locale}
                          locale={isFa ? 'fa-IR' : 'en-US'}
                          value={invoiceAmount}
                          onValueChange={setInvoiceAmount}
                          unit={isFa ? 'تومان' : 'IRT'}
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
                          {isFa ? 'ویرایش سفارش' : 'Edit order'}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {isFa
                            ? 'فرم صفحه را در یک پنجره باز کنید.'
                            : 'Open this form in a dialog.'}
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
                              {isFa ? 'ویرایش سریع' : 'Quick edit'}
                            </Button>
                          }
                        />
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>
                              {isFa ? 'ویرایش سریع سفارش' : 'Quick Edit Order'}
                            </DialogTitle>
                            <DialogDescription>
                              {isFa
                                ? 'با ذخیرهٔ تغییرات، سفارش در صفحه هم به‌روز می‌شود.'
                                : 'Save to update the order on the page.'}
                            </DialogDescription>
                          </DialogHeader>
                          <SharedOrderForm
                            locale={locale}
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
                      <SharedOrderForm
                        locale={locale}
                        order={order}
                        onChange={setOrder}
                      />
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-semibold">
                        {isFa ? 'نقش کاربر' : 'User role'}
                      </h3>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant={admin ? 'ghost' : 'secondary'}
                          aria-pressed={!admin}
                          onClick={() => setAdmin(false)}
                        >
                          {isFa ? 'بیننده' : 'Viewer'}
                        </Button>
                        <Button
                          size="sm"
                          variant={admin ? 'secondary' : 'ghost'}
                          aria-pressed={admin}
                          onClick={() => setAdmin(true)}
                        >
                          {isFa ? 'مدیر' : 'Admin'}
                        </Button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 border-y py-4 text-sm">
                      <span className="me-auto text-muted-foreground">
                        {isFa ? 'منو' : 'Menu'}
                      </span>
                      <Badge variant="outline">
                        {isFa ? 'سفارش‌ها' : 'Orders'}
                      </Badge>
                      <Badge variant="outline">
                        {isFa ? 'مشتری‌ها' : 'Customers'}
                      </Badge>
                      {admin && <Badge>{isFa ? 'گزارش‌ها' : 'Reports'}</Badge>}
                    </div>
                    <p dir="ltr" className="font-mono text-sm">
                      /reports · reports.read
                    </p>
                    <output className="flex items-center gap-2 rounded-lg bg-muted p-4 text-sm">
                      {admin ? (
                        <IconCheck className="size-5 text-primary" />
                      ) : (
                        <IconLock className="size-5" />
                      )}
                      {admin
                        ? isFa
                          ? 'صفحهٔ گزارش‌ها در دسترس است.'
                          : 'Reports page available'
                        : isFa
                          ? 'دسترسی به گزارش‌ها مجاز نیست.'
                          : 'Access to reports denied'}
                    </output>
                  </div>
                )}
              </div>
            </div>
            <Link
              to={guide}
              className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              {isFa ? 'مشاهدهٔ نمونه‌کد' : 'View the implementation'}
              <IconArrowRight size={16} className="rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
