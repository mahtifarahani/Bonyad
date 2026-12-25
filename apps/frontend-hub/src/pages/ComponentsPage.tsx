import { useState } from 'react'

import { Badge } from '@bonyad/ui/badge'
import { Button } from '@bonyad/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@bonyad/ui/card'
import { DatePicker } from '@bonyad/ui/date-picker'
import { DirectionProvider } from '@bonyad/ui/direction'
import { Field, FieldGroup, FieldLabel } from '@bonyad/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@bonyad/ui/input-group'
import type { UiStrings } from '@bonyad/ui/lib/ui-strings'
import { LocaleProvider } from '@bonyad/ui/locale'
import { MoneyInput } from '@bonyad/ui/money-input'
import { PasswordInput } from '@bonyad/ui/password-input'
import { IconExternalLink, IconSearch } from '@tabler/icons-react'

import { CodeBlock } from '../components/CodeBlock'
import { PageHeader } from '../components/PageHeader'
import {
  additions,
  type ComponentEntry,
  componentTitle,
  shadcnComponents,
} from '../content/components'
import { shadcnDocsUrl, storyUrl } from '../lib/links'

const germanStrings: Partial<UiStrings> = {
  Close: 'Schließen',
  'Pick a date': 'Datum wählen',
  'Go to next month': 'Zum nächsten Monat',
  'Go to previous month': 'Zum vorherigen Monat',
  'Show password': 'Passwort anzeigen',
  Today: 'Heute',
  Selected: 'Ausgewählt',
}

/** Two live cards showing direction and language configured independently. */
function Showcase() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <DirectionProvider direction="rtl">
        <LocaleProvider locale="fa-IR">
          <Card dir="rtl" lang="fa-IR">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium">
                فارسی · راست‌به‌چپ
              </CardTitle>
              <code dir="ltr" className="text-xs text-muted-foreground">
                fa-IR · rtl
              </code>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                <Button size="sm">ثبت سفارش</Button>
                <Button size="sm" variant="secondary">
                  پیش‌نویس
                </Button>
                <Button size="sm" variant="outline">
                  انصراف
                </Button>
                <Button size="sm" variant="destructive">
                  حذف
                </Button>
                <Badge>جدید</Badge>
                <Badge variant="secondary">در انتظار</Badge>
              </div>
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="showcase-fa-date">
                    تاریخ تحویل
                  </FieldLabel>
                  <DatePicker
                    id="showcase-fa-date"
                    className="w-full"
                    defaultValue="2026-12-01"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="showcase-fa-money">مبلغ</FieldLabel>
                  <MoneyInput id="showcase-fa-money" defaultValue={1250000} />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="showcase-fa-password">
                    رمز عبور
                  </FieldLabel>
                  <PasswordInput
                    id="showcase-fa-password"
                    defaultValue="secret-123"
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </LocaleProvider>
      </DirectionProvider>

      <DirectionProvider direction="ltr">
        <LocaleProvider locale="de-DE" currency="EUR" strings={germanStrings}>
          <Card dir="ltr" lang="de-DE">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
              <CardTitle className="text-sm font-medium">
                Deutsch · Links nach rechts
              </CardTitle>
              <code className="text-xs text-muted-foreground">
                de-DE · EUR · ltr
              </code>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                <Button size="sm">Bestellen</Button>
                <Button size="sm" variant="secondary">
                  Entwurf
                </Button>
                <Button size="sm" variant="outline">
                  Abbrechen
                </Button>
                <Button size="sm" variant="destructive">
                  Löschen
                </Button>
                <Badge>Neu</Badge>
                <Badge variant="secondary">Offen</Badge>
              </div>
              <FieldGroup className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="showcase-de-date">
                    Lieferdatum
                  </FieldLabel>
                  <DatePicker
                    id="showcase-de-date"
                    className="w-full"
                    defaultValue="2026-12-01"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="showcase-de-money">Betrag</FieldLabel>
                  <MoneyInput id="showcase-de-money" defaultValue={1250} />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="showcase-de-password">
                    Passwort
                  </FieldLabel>
                  <PasswordInput
                    id="showcase-de-password"
                    defaultValue="secret-123"
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </LocaleProvider>
      </DirectionProvider>
    </div>
  )
}

function ComponentRow({ entry }: { entry: ComponentEntry }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
      <div className="flex min-w-48 flex-1 flex-col gap-0.5">
        <span className="font-medium">{componentTitle(entry.name)}</span>
        <code className="text-xs text-muted-foreground">
          @bonyad/ui/{entry.name}
        </code>
        {entry.description && (
          <span className="text-sm text-muted-foreground">
            {entry.description}
          </span>
        )}
      </div>
      <div className="flex gap-3 text-sm">
        {entry.story && (
          <a
            className="inline-flex items-center gap-1 text-primary hover:underline"
            href={storyUrl(entry.story)}
          >
            Storybook <IconExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
        {entry.kind === 'shadcn' && (
          <a
            className="inline-flex items-center gap-1 text-primary hover:underline"
            href={shadcnDocsUrl(entry.name)}
          >
            shadcn docs <IconExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
      </div>
    </li>
  )
}

export function ComponentsPage() {
  const [query, setQuery] = useState('')
  const matches = (entry: ComponentEntry) =>
    entry.name.includes(query.trim().toLowerCase()) ||
    componentTitle(entry.name)
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  const raw = shadcnComponents.filter(matches)
  const bonyad = additions.filter(matches)

  return (
    <div className="flex flex-col gap-10">
      <PageHeader title="Components">
        {shadcnComponents.length} shadcn components, generated by the shadcn CLI
        and never edited by hand, and {additions.length} Bonyad additions
        written in shadcn&apos;s style. Import each one on its own:{' '}
        <code>@bonyad/ui/&lt;name&gt;</code>.
      </PageHeader>

      <section aria-labelledby="showcase" className="flex flex-col gap-3">
        <h2 id="showcase" className="text-xl font-semibold">
          Live, in any language
        </h2>
        <p className="text-sm text-muted-foreground">
          <code>DirectionProvider</code> sets layout direction;{' '}
          <code>LocaleProvider</code> sets calendar, digits, currency, and
          component strings separately. English and Persian strings are built
          in; any other language passes its own.
        </p>
        <Showcase />
        <CodeBlock
          title="the only change from a shadcn example"
          code={
            '- import { Button } from "@/components/ui/button"\n+ import { Button } from "@bonyad/ui/button"'
          }
        />
      </section>

      <InputGroup className="max-w-sm">
        <InputGroupAddon>
          <IconSearch />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Filter components"
          placeholder="Filter components"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </InputGroup>

      <section aria-labelledby="additions" className="flex flex-col gap-2">
        <h2 id="additions" className="text-xl font-semibold">
          Bonyad additions <Badge variant="secondary">{bonyad.length}</Badge>
        </h2>
        <ul className="divide-y">
          {bonyad.map((entry) => (
            <ComponentRow key={entry.name} entry={entry} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="raw" className="flex flex-col gap-2">
        <h2 id="raw" className="text-xl font-semibold">
          shadcn components <Badge variant="outline">{raw.length}</Badge>
        </h2>
        <ul className="grid divide-y md:grid-cols-2 md:gap-x-8 md:divide-y-0">
          {raw.map((entry) => (
            <ComponentRow key={entry.name} entry={entry} />
          ))}
        </ul>
      </section>
    </div>
  )
}
