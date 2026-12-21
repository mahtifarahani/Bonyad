import { useState } from 'react'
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
import { MoneyInput } from '@bonyad/ui/money-input'
import {
  IconCheck,
  IconExternalLink,
  IconSearch,
  IconSparkles,
  IconTerminal2,
} from '@tabler/icons-react'
import { cn } from 'tailwind-variants'

import { copy, type Locale } from '../content/copy'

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

function SharedOrderForm({
  locale,
  onDone,
}: {
  locale: Locale
  onDone?: () => void
}) {
  const isFa = locale === 'fa'
  const [title, setTitle] = useState(
    isFa ? 'اشتراک سازمانی سالانه' : 'Annual Team Plan',
  )
  const [price, setPrice] = useState<number | null>(4850000)
  const [saved, setSaved] = useState(false)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setSaved(true)
        onDone?.()
      }}
      className="space-y-4"
    >
      <Field>
        <FieldLabel htmlFor="shared-title">
          {isFa ? 'عنوان سفارش' : 'Order Title'}
        </FieldLabel>
        <Input
          id="shared-title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setSaved(false)
          }}
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="shared-price">
          {isFa ? 'مبلغ' : 'Amount'}
        </FieldLabel>
        <MoneyInput
          id="shared-price"
          value={price}
          onValueChange={(v) => {
            setPrice(v)
            setSaved(false)
          }}
          unit={isFa ? 'تومان' : 'IRT'}
        />
      </Field>
      <div className="flex items-center justify-between pt-1">
        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
            <IconCheck className="size-3.5" />
            {isFa ? 'ذخیره شد' : 'Saved'}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">
            {isFa ? 'بدون وابستگی به PageLayout' : 'Decoupled from PageLayout'}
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

  // Step 01 state
  const [jalaliDate, setJalaliDate] = useState<string | null>('2026-12-21')
  const [invoiceAmount, setInvoiceAmount] = useState<number | null>(12750000)

  // Step 02 state (URL-synced table preview)
  const [statusFilter, setStatusFilter] = useState<OrderStatus>('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Step 03 state (Dialog preview)
  const [dialogOpen, setDialogOpen] = useState(false)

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
    <section id="workflow" className="border-b border-border/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Start Column: Retool-inspired numbered interactive steps */}
          <div className="lg:col-span-5">
            <p className="kicker mb-4">
              {isFa ? '۰۲' : '02'} / {t.nav.workflow}
            </p>
            <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              {t.workflow.title}
            </h2>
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
                    className={cn(
                      'w-full py-4 text-start transition-colors',
                      isActive
                        ? 'text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <div className="flex items-center justify-between gap-4">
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
                    </div>
                    {isActive && (
                      <div className="mt-2.5 space-y-2.5">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {step.description}
                        </p>
                        <Badge
                          variant="outline"
                          className="font-mono text-[11px]"
                        >
                          {step.tag}
                        </Badge>
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* End Column: Brand-tinted showcase frame (Retool-inspired) */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-primary/20 bg-primary/8 p-4 sm:p-6">
              <div className="rounded-xl border border-border bg-card p-5 shadow-md sm:p-6">
                {activeStep === 0 && (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold">
                          {isFa
                            ? 'کنترل‌های بومی فارسی'
                            : 'Persian-First Inputs'}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {isFa
                            ? 'خروجی استاندارد ISO و عدد خالص برای API و Zod'
                            : 'Clean ISO strings and raw numbers for APIs & Zod'}
                        </p>
                      </div>
                      <Badge variant="secondary">@bonyad/ui</Badge>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="wf-date">
                          {isFa ? 'انتخاب تاریخ جلالی' : 'Jalali DatePicker'}
                        </FieldLabel>
                        <DatePicker
                          id="wf-date"
                          value={jalaliDate}
                          onValueChange={setJalaliDate}
                          className="w-full"
                        />
                      </Field>

                      <Field>
                        <FieldLabel htmlFor="wf-money">
                          {isFa ? 'مبلغ فاکتور' : 'Invoice MoneyInput'}
                        </FieldLabel>
                        <MoneyInput
                          id="wf-money"
                          value={invoiceAmount}
                          onValueChange={setInvoiceAmount}
                          unit={isFa ? 'تومان' : 'IRT'}
                        />
                      </Field>
                    </div>

                    <div
                      dir="ltr"
                      className="rounded-lg border border-border bg-muted/50 p-3.5 font-mono text-xs text-foreground"
                    >
                      <div className="mb-1 text-[11px] text-muted-foreground">
                        {'// Form payload sent to backend'}
                      </div>
                      {`{ "deliveryDate": "${jalaliDate ?? ''}", "amount": ${invoiceAmount ?? 0} }`}
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-4">
                    {/* Live URL bar */}
                    <div
                      dir="ltr"
                      className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2 font-mono text-xs"
                    >
                      <span className="size-2 rounded-full bg-primary" />
                      <span className="truncate text-muted-foreground">
                        panel.bonyad.dev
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
                      <table className="w-full text-start text-xs">
                        <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                          <tr>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {isFa ? 'شناسه' : 'ID'}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
                              {isFa ? 'مشتری' : 'Customer'}
                            </th>
                            <th className="px-3 py-2.5 text-start font-medium">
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
                              <td className="px-3 py-2.5 font-mono text-muted-foreground">
                                {row.id}
                              </td>
                              <td className="px-3 py-2.5 font-medium">
                                {isFa ? row.customerFa : row.customerEn}
                              </td>
                              <td className="px-3 py-2.5">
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

                {activeStep === 2 && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-semibold">
                          {isFa
                            ? 'فرم یکتا در صفحه و دیالوگ'
                            : 'One Form, Two Contexts'}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {isFa
                            ? 'همین فرم زیر را بدون هیچ تغییر داخل FormDialog هم باز کنید'
                            : 'Open this exact form component inside a live Dialog'}
                        </p>
                      </div>

                      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger
                          render={
                            <Button variant="outline" size="sm">
                              <IconExternalLink data-icon="inline-start" />
                              {isFa
                                ? 'باز کردن در FormDialog'
                                : 'Open in FormDialog'}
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
                                ? 'دقیقاً همان کامپوننت فرم، این بار داخل دیالوگ بنیاد.'
                                : 'The exact same form component rendered inside a Dialog.'}
                            </DialogDescription>
                          </DialogHeader>
                          <SharedOrderForm
                            locale={locale}
                            onDone={() =>
                              window.setTimeout(() => setDialogOpen(false), 500)
                            }
                          />
                          <DialogFooter showCloseButton />
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="rounded-xl border border-border bg-muted/25 p-4">
                      <SharedOrderForm locale={locale} />
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <IconSparkles className="size-4 text-primary" />
                        <h3 className="text-sm font-semibold">
                          {isFa
                            ? 'اسکچ و سرورهای MCP بنیاد'
                            : 'Sketch Prototyping & MCP Servers'}
                        </h3>
                      </div>
                      <Badge variant="outline">Agent-Ready</Badge>
                    </div>

                    <div className="rounded-lg border border-border bg-muted/40 p-3.5 text-xs leading-relaxed">
                      <div className="mb-1 font-semibold text-primary">
                        {isFa ? 'پرامپت به فارسی:' : 'Prompt:'}
                      </div>
                      <p className="text-foreground">
                        {isFa
                          ? '«یه صفحه لیست مشتریان بساز با فیلتر وضعیت، جستجو در URL و فرم افزودن داخل دیالوگ با تاریخ جلالی.»'
                          : '“Build a Customers list with URL status filters, search, and a create form in a FormDialog with a Jalali date picker.”'}
                      </p>
                    </div>

                    <div
                      dir="ltr"
                      className="rounded-lg border border-border bg-muted/60 p-4 font-mono text-xs leading-6"
                    >
                      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                        <IconTerminal2 className="size-3.5 text-primary" />
                        <span>@bonyad/ravand-mcp + CLI</span>
                      </div>
                      <div>$ pnpm ravand add list form Customers</div>
                      <div className="text-muted-foreground">
                        + src/routes/(app)/customers/index.tsx
                      </div>
                      <div className="text-muted-foreground">
                        + src/modules/Customers/ListPage.tsx
                      </div>
                      <div className="text-muted-foreground">
                        + src/modules/Customers/Form.tsx
                      </div>
                      <div className="mt-2 text-primary">
                        ✓ ravand check passed · 0 violations
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
