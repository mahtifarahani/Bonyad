# Get started

Build an order form with shared fields, validation, a locale-aware date picker, and a language switch. Once it works, add `@bonyad/ravand` to build a full [Ravand admin panel](/docs/panel).

Already have a React app? [Install the packages](#2-install-bonyad-ui-and-tailwind-css-v4) and keep your current project. If your team already uses Bonyad, jump to the [form example](#6-build-your-first-form) or [join an existing rollout](/docs/adoption).

## Which packages do you need?

Two packages go into your app, and two are dev tools for whoever writes the code (all four share one version number):

- **Building a site or app:** start with `@bonyad/ui`. If you code with an AI assistant (Claude Code, Cursor, Codex, ...), add `@bonyad/ui-mcp` to its MCP config too—your app runs without it, and installing an MCP package does nothing until it is configured.
- **Building an admin panel:** add `@bonyad/ravand` on top of `@bonyad/ui` (which completes `@bonyad/ui` with routes, tables, forms, layouts, and dialogs) plus `@bonyad/ravand-mcp` (CLI and MCP server). A panel uses both packages, so configure **both** `@bonyad/ui-mcp` and `@bonyad/ravand-mcp` for an AI assistant (`@bonyad/ravand-mcp` does not contain the UI components). See [Build an admin panel](/docs/panel) and [Agents, MCP servers, CLI and Sketch](/docs/agents).

## Prerequisites

- **Node.js** 24 (recommended for the Vite setup below)
- **React** 19 (`react` and `react-dom` `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` `^4.3.0`)

## 1. Create a Vite React TypeScript app

If you do not already have a project, scaffold one with Vite:

```bash
pnpm create vite my-bonyad-app --template react-ts
cd my-bonyad-app
pnpm install
```

You can also use `npm` or `yarn` if you prefer—just substitute your package manager in the commands below.

## 2. Install `@bonyad/ui` and Tailwind CSS v4

Install `@bonyad/ui`, its icon library (`@tabler/icons-react`), `tailwind-variants` for class merging and variants in your own code, and the Tailwind v4 Vite plugin:

```bash
pnpm add @bonyad/ui @tabler/icons-react tailwind-variants
pnpm add -D tailwindcss @tailwindcss/vite
```

If you write code with an AI assistant, add `@bonyad/ui-mcp` to its MCP config too:

```bash
# Claude Code (for Cursor, Codex, etc. see /docs/agents)
claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp
```

## 3. Enable the Tailwind Vite plugin

Register `tailwindcss()` alongside `react()` in `vite.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

## 4. Import the stylesheet

Replace the contents of `src/index.css` with a single import:

```css
/* src/index.css */
@import '@bonyad/ui/styles.css';
```

Make sure `src/main.tsx` imports `./index.css`.

`@bonyad/ui/styles.css` is the only stylesheet your app needs. It already includes:

- `@import "tailwindcss"`, `tw-animate-css`, and shadcn's Tailwind utilities
- `@source '../'` so Tailwind automatically scans `@bonyad/ui`'s components inside `node_modules`
- The light and dark OKLCH theme tokens, radii, elevation shadows, and motion tokens
- The bundled `YekanBakh` variable font (`100`–`900`)
- Tactile surface polish and pointer-cursor defaults for interactive controls

Do **not** add `@import "tailwindcss";` or an `@source` directive for `@bonyad/ui`—doing so duplicates Tailwind's output and breaks cascade order.

## 5. Set document language, direction, and root providers

Bonyad works in any language, RTL or LTR. Reading direction (`<html dir>` and `DirectionProvider`) and language (`<html lang>` and `LocaleProvider`) are set separately. Without providers, components default to English (`en-US`), left to right.

Update `index.html`:

```html
<!doctype html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My Bonyad App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

For a Persian RTL app, use `<html lang="fa" dir="rtl">` instead.

Next, wrap your app in [`DirectionProvider`](/docs/ui/direction), `LocaleProvider`, [`TooltipProvider`](/docs/ui/tooltip), and [`Toaster`](/docs/ui/sonner) in `src/main.tsx`:

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { DirectionProvider } from '@bonyad/ui/direction'
import { LocaleProvider } from '@bonyad/ui/locale'
import { Toaster } from '@bonyad/ui/sonner'
import { TooltipProvider } from '@bonyad/ui/tooltip'

import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Keep DirectionProvider aligned with <html dir> and LocaleProvider with <html lang> */}
    <DirectionProvider direction="ltr">
      <LocaleProvider locale="en-US" currency="USD">
        <TooltipProvider>
          <App />
          <Toaster />
        </TooltipProvider>
      </LocaleProvider>
    </DirectionProvider>
  </StrictMode>,
)
```

`DirectionProvider` configures Base UI's reading direction and keeps direction-aware components—like [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet), and [`Toaster`](/docs/ui/sonner)—in sync. `LocaleProvider` sets built-in component labels, digits, calendar, and currency independently (see [Languages and direction](/docs/persian) for Persian, German, and other languages).

> If you are building an admin panel with `@bonyad/ravand`, `RavandProvider` renders `DirectionProvider`, `LocaleProvider`, `TooltipProvider`, and `Toaster` for you. See [Build an admin panel](/docs/panel).

## 6. Build your first form

Replace `src/App.tsx` with the example below. It demonstrates:

- Dynamic language, RTL/LTR (via `localeDirection`), and light/dark switching synchronized with `<html>`, `DirectionProvider`, and `LocaleProvider`
- Accessible form fields with [`Field`](/docs/ui/field), `FieldLabel`, `FieldDescription`, and `FieldError`
- An LTR email field inside an RTL page (`dir="ltr"`)
- Locale-aware [`MoneyInput`](/docs/ui/money-input) (accepts Persian, Arabic, and Latin digits, outputs a `number | null`)
- Locale-aware [`DatePicker`](/docs/ui/date-picker) (Gregorian in `en-US`, Jalali in `fa-IR`, always outputs an ISO `"yyyy-MM-dd"` string)
- Logical Tailwind utilities (`ms-auto`, `text-start`) and semantic theme tokens

```tsx
import { useEffect, useState, type FormEvent } from 'react'
import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import { DatePicker } from '@bonyad/ui/date-picker'
import { DirectionProvider } from '@bonyad/ui/direction'
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@bonyad/ui/field'
import { Input } from '@bonyad/ui/input'
import { localeDirection } from '@bonyad/ui/lib/locale'
import { LocaleProvider, useLocale } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import { IconCheck, IconLanguage, IconMoon, IconSun } from '@tabler/icons-react'

type Locale = 'fa-IR' | 'en-US'

type OrderSubmission = {
  customer: string
  email: string
  amount: number
  deliveryDate: string
}

const COPY = {
  'fa-IR': {
    title: 'ثبت سفارش جدید',
    description: 'فرم با تقویم جلالی و ورودی مبلغ هماهنگ با زبان.',
    customer: 'نام مشتری',
    customerPlaceholder: 'مثلاً سارا رضایی',
    email: 'ایمیل',
    emailHint: 'فیلد ایمیل در حالت راست‌به‌چپ نیز چپ‌به‌راست تایپ می‌شود.',
    amount: 'مبلغ سفارش',
    deliveryDate: 'تاریخ تحویل',
    submit: 'ثبت سفارش',
    reset: 'پاک کردن',
    switchLang: 'English (LTR)',
    saved: 'ثبت شد',
    errors: {
      customer: 'نام مشتری الزامی است.',
      email: 'یک ایمیل معتبر وارد کنید.',
      amount: 'مبلغ باید بیشتر از صفر باشد.',
      deliveryDate: 'تاریخ تحویل را انتخاب کنید.',
    },
  },
  'en-US': {
    title: 'Create New Order',
    description: 'Locale-aware date picking and grouped currency input.',
    customer: 'Customer name',
    customerPlaceholder: 'e.g. Sara Rezaei',
    email: 'Email',
    emailHint:
      'Technical fields stay LTR even when the page is switched to RTL.',
    amount: 'Order amount',
    deliveryDate: 'Delivery date',
    submit: 'Create order',
    reset: 'Reset',
    switchLang: 'فارسی (RTL)',
    saved: 'Saved',
    errors: {
      customer: 'Customer name is required.',
      email: 'Enter a valid email address.',
      amount: 'Amount must be greater than zero.',
      deliveryDate: 'Select a delivery date.',
    },
  },
} as const

function SavedOrderCard({
  order,
  savedLabel,
}: {
  order: OrderSubmission
  savedLabel: string
}) {
  const { formatMoney, formatDate } = useLocale()
  return (
    <Card size="sm">
      <CardContent className="flex flex-col gap-2 text-start">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium">{order.customer}</span>
          <Badge variant="secondary">{savedLabel}</Badge>
        </div>
        <p className="text-muted-foreground" dir="ltr">
          {order.email}
        </p>
        <p className="text-muted-foreground">
          {formatMoney(order.amount)} — {formatDate(order.deliveryDate)}
        </p>
      </CardContent>
    </Card>
  )
}

export default function App() {
  const [locale, setLocale] = useState<Locale>('fa-IR')
  const [dark, setDark] = useState(false)

  const [customer, setCustomer] = useState('')
  const [email, setEmail] = useState('')
  const [amount, setAmount] = useState<number | null>(1_250_000)
  const [deliveryDate, setDeliveryDate] = useState<string | null>('2026-12-01')
  const [submitted, setSubmitted] = useState(false)
  const [savedOrder, setSavedOrder] = useState<OrderSubmission | null>(null)

  const dir = localeDirection(locale)
  const t = COPY[locale]

  useEffect(() => {
    const root = document.documentElement
    root.lang = locale
    root.dir = dir
    root.classList.toggle('dark', dark)
  }, [locale, dir, dark])

  const errors = {
    customer:
      submitted && customer.trim() === '' ? t.errors.customer : undefined,
    email:
      submitted && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? t.errors.email
        : undefined,
    amount:
      submitted && (amount === null || amount <= 0)
        ? t.errors.amount
        : undefined,
    deliveryDate:
      submitted && !deliveryDate ? t.errors.deliveryDate : undefined,
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)

    if (
      customer.trim() === '' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      amount === null ||
      amount <= 0 ||
      !deliveryDate
    ) {
      return
    }

    setSavedOrder({
      customer: customer.trim(),
      email: email.trim(),
      amount,
      deliveryDate,
    })
  }

  const handleReset = () => {
    setCustomer('')
    setEmail('')
    setAmount(null)
    setDeliveryDate(null)
    setSubmitted(false)
    setSavedOrder(null)
  }

  return (
    <DirectionProvider direction={dir}>
      <LocaleProvider
        locale={locale}
        currency={locale === 'en-US' ? 'USD' : undefined}
      >
        <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-6 px-4 py-12">
          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setLocale((l) => (l === 'fa-IR' ? 'en-US' : 'fa-IR'))
              }
            >
              <IconLanguage data-icon="inline-start" />
              {t.switchLang}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label={locale === 'fa-IR' ? 'حالت تیره' : 'Dark mode'}
              aria-pressed={dark}
              onClick={() => setDark((d) => !d)}
            >
              {dark ? <IconSun /> : <IconMoon />}
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t.title}</CardTitle>
              <CardDescription>{t.description}</CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit} noValidate>
              <CardContent>
                <FieldGroup>
                  <Field data-invalid={Boolean(errors.customer) || undefined}>
                    <FieldLabel htmlFor="customer">{t.customer}</FieldLabel>
                    <Input
                      id="customer"
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                      placeholder={t.customerPlaceholder}
                      aria-invalid={Boolean(errors.customer) || undefined}
                    />
                    {errors.customer && (
                      <FieldError>{errors.customer}</FieldError>
                    )}
                  </Field>

                  <Field data-invalid={Boolean(errors.email) || undefined}>
                    <FieldLabel htmlFor="email">{t.email}</FieldLabel>
                    <Input
                      id="email"
                      type="email"
                      dir="ltr"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="sara@example.com"
                      aria-invalid={Boolean(errors.email) || undefined}
                    />
                    <FieldDescription>{t.emailHint}</FieldDescription>
                    {errors.email && <FieldError>{errors.email}</FieldError>}
                  </Field>

                  <Field data-invalid={Boolean(errors.amount) || undefined}>
                    <FieldLabel htmlFor="amount">{t.amount}</FieldLabel>
                    <MoneyInput
                      id="amount"
                      value={amount}
                      onValueChange={setAmount}
                      aria-invalid={Boolean(errors.amount) || undefined}
                    />
                    {errors.amount && <FieldError>{errors.amount}</FieldError>}
                  </Field>

                  <Field
                    data-invalid={Boolean(errors.deliveryDate) || undefined}
                  >
                    <FieldLabel htmlFor="delivery-date">
                      {t.deliveryDate}
                    </FieldLabel>
                    <DatePicker
                      id="delivery-date"
                      value={deliveryDate}
                      onValueChange={setDeliveryDate}
                      aria-invalid={Boolean(errors.deliveryDate) || undefined}
                    />
                    {errors.deliveryDate && (
                      <FieldError>{errors.deliveryDate}</FieldError>
                    )}
                  </Field>
                </FieldGroup>
              </CardContent>

              <CardFooter className="mt-6 justify-end gap-2 border-t">
                <Button type="button" variant="secondary" onClick={handleReset}>
                  {t.reset}
                </Button>
                <Button type="submit">
                  <IconCheck data-icon="inline-start" />
                  {t.submit}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {savedOrder && (
            <SavedOrderCard order={savedOrder} savedLabel={t.saved} />
          )}
        </main>
      </LocaleProvider>
    </DirectionProvider>
  )
}
```

Run `pnpm dev`, open the local server URL, and try typing Persian digits (`۲۵۰۰۰۰۰`) into the amount field, picking a Jalali date with the keyboard, and toggling between RTL/LTR and light/dark modes.

## Core conventions

If you already know shadcn/ui, almost everything transfers directly. Keep these five conventions in mind:

### 1. One subpath import per component

There is no root `@bonyad/ui` barrel export. Import each component from its own subpath:

```diff
- import { Button } from '@/components/ui/button'
+ import { Button } from '@bonyad/ui/button'
```

| shadcn/ui                             | `@bonyad/ui`                  |
| ------------------------------------- | ----------------------------- |
| `@/components/ui/<name>`              | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                  | `@bonyad/ui/hooks/use-mobile` |
| `cn` from `@/lib/utils`               | `cn` from `tailwind-variants` |
| `cva` from `class-variance-authority` | `tv` from `tailwind-variants` |

### 2. Base UI `render` prop instead of `asChild`

`@bonyad/ui` uses Base UI primitives, not Radix UI. There is no `asChild` prop. Compose triggers and polymorphic elements with the `render` prop:

```tsx
import { Button } from '@bonyad/ui/button'
import { DialogTrigger } from '@bonyad/ui/dialog'

// Trigger rendered as a Button
<DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>

// Button rendered as a non-button element (anchor or router Link): add nativeButton={false}
<Button render={<a href="/docs/ui/button" />} nativeButton={false}>
  Read Button docs
</Button>
```

Always pass `nativeButton={false}` when `render` replaces a [`Button`](/docs/ui/button) with a non-button element (`a`, `span`, or a router `Link`) so Base UI keeps keyboard and ARIA semantics valid.

### 3. Tabler icons with `data-icon`

Use `@tabler/icons-react`. Inside buttons and badges, mark leading or trailing icons with `data-icon="inline-start"` or `data-icon="inline-end"` so spacing adjusts automatically in both RTL and LTR:

```tsx
import { Button } from '@bonyad/ui/button'
import { IconArrowRight, IconPlus } from '@tabler/icons-react'

<Button>
  <IconPlus data-icon="inline-start" />
  New item
</Button>

<Button variant="outline">
  Continue
  <IconArrowRight data-icon="inline-end" className="rtl:rotate-180" />
</Button>
```

### 4. Logical CSS classes only

Write `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-e-*`, and `text-start` instead of physical classes like `ml-`, `right-`, or `text-left`. See [Styling & Theming](/docs/styling) for the full mapping.

### 5. Customizing a single component locally

Never edit files inside `node_modules/@bonyad/ui`. If one app needs custom markup for a specific component, copy it into your project using the shadcn CLI with Bonyad's preset config (`@bonyad/ui/configs/components.json`, which uses style `base-vega`, `rtl: true`, and `tabler` icons):

```bash
npx shadcn@latest add button
```

Then edit your local copy while importing all other components from `@bonyad/ui/<name>`.

## Common pitfalls

- **Importing from `@bonyad/ui` directly:** `@bonyad/ui` has no root entry. Always import `@bonyad/ui/<name>` (for example, `@bonyad/ui/button`).
- **Importing `tailwindcss` twice:** `@bonyad/ui/styles.css` already contains `@import "tailwindcss"`. Removing any duplicate `@import "tailwindcss"` prevents broken utility ordering and theme overrides.
- **Mismatched `dir` and `DirectionProvider`, or missing `LocaleProvider`:** `DirectionProvider`'s `direction` prop defaults to `"ltr"`, and it controls layout and arrow keys only. If `<html dir="rtl">` is set without `<DirectionProvider direction="rtl">`, menus, sheets, sidebars, and calendars will open on the wrong side. To switch built-in strings, digits, currency, and calendar to Persian or another language, mount `LocaleProvider` alongside it.
- **Using `asChild`:** Base UI ignores or errors on `asChild`. Use `render={<... />}` instead.
- **Using `lucide-react`, `cva`, `clsx`, or `tailwind-merge`:** Standardize on `@tabler/icons-react` and `cn` / `tv` from `tailwind-variants`.
- **Using raw hex or palette colors (`text-emerald-600`):** Represent status with a [`Badge`](/docs/ui/badge) `color` (`success`, `warning`, `info`, `destructive`), and use semantic tokens like `bg-card` and `text-muted-foreground`.

## Next steps

- Learn how tokens, fonts, dark mode, and logical utilities work in [Styling & Theming](/docs/styling).
- Explore language setup, locale-aware date/number/money inputs, and Persian helpers in [Languages and direction](/docs/persian).
- Review WCAG 2.2 AA practices and keyboard patterns in [Accessibility](/docs/accessibility).
- Building a full data-driven admin interface? Check out [Build an admin panel](/docs/panel).
- Browse component references starting with [Button](/docs/ui/button), [Field](/docs/ui/field), and [Date Picker](/docs/ui/date-picker).
