# Sprachen und Richtung

`@bonyad/ui` und `@bonyad/ravand` funktionieren in jeder Sprache, rechts-nach-links oder links-nach-rechts. **Schreibrichtung und Sprache sind getrennt:** `DirectionProvider` steuert ausschließlich Layout und Pfeiltastenrichtung, während `LocaleProvider` eingebaute Komponententexte, Ziffern, Kalender und Währung steuert.

Das Datenprinzip bleibt in jeder Sprache gleich: Die **Darstellung** ist für die Person vor dem Bildschirm lokalisiert, während die **Daten** maschinenfreundlich bleiben (`number`, ISO-Strings `"yyyy-MM-dd"`, `Date` und `File[]`).

Ohne Provider ist Englisch (`en-US`, LTR) voreingestellt. Englische und persische Texte werden mitgeliefert, und Persisch bekommt besondere Unterstützung (Jalali-Kalender, Zahlen in Worten, eingebettete Schriftart YekanBakh). Jede andere Sprache funktioniert über `Intl`-Formatierung und ein eigenes `strings`-Wörterbuch.

## Sprache getrennt von der Richtung

### `DirectionProvider`

Umschließe deine Anwendung mit [`DirectionProvider`](/docs/ui/direction) aus `@bonyad/ui/direction` und halte seine Prop `direction` synchron mit `<html dir>`:

<!-- code 1 -->

`DirectionProvider` setzt die Schreibrichtung von Base UI und hält richtungsabhängige Komponenten – wie [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) und [`Toaster`](/docs/ui/sonner) – synchron:

- **[`Calendar`](/docs/ui/calendar):** ordnet die Pfeiltasten der aktiven Schreibrichtung zu (`ArrowLeft` springt in RTL zum nächsten Tag).
- **[`Carousel`](/docs/ui/carousel):** konfiguriert Scroll-Richtung, Pfeiltasten und Ausrichtung der Chevrons.
- **[`Sidebar`](/docs/ui/sidebar) & [`Sheet`](/docs/ui/sheet):** platziert `Sidebar` standardmäßig am Inline-Start (rechts in RTL, links in LTR) und `Sheet` am Inline-End.

`DirectionProvider` ändert niemals Texte, Ziffern, Währung oder Kalender. Der Standardwert von `direction` ist `"ltr"`.

### `LocaleProvider` und `useLocale`

Umschließe deine App mit `LocaleProvider` aus `@bonyad/ui/locale`, um das BCP-47-`locale`, eine optionale ISO-4217-`currency` und optionale `strings` (`Partial<UiStrings>`) zu setzen. Halte `<html lang>` synchron mit `locale`:

<!-- code 2 -->

Bei jeder anderen Sprache kommen Ziffern, Trennzeichen, Monatsnamen, erster Wochentag und Währungssymbole aus `Intl`. Übergib eigene `strings` für eingebaute Komponenten-Labels (fehlende Schlüssel fallen auf Englisch zurück):

<!-- code 3 -->

Verschachtle einen `LocaleProvider` in einem anderen, wenn ein einzelner Bereich der Seite eine andere Sprache oder Währung nutzt. In Komponenten rufst du `useLocale()` auf, um Werte genauso zu formatieren wie die Eingaben von Bonyad:

<!-- code 4 -->

### In einem Ravand-Panel (`RavandProvider`)

`RavandProvider` bindet sowohl `DirectionProvider` als auch `LocaleProvider` für dich ein. Standardmäßig nutzt er `locale="en-US"` und `dir={localeDirection(locale)}` (`"ltr"`):

<!-- code 5 -->

### Sprache zur Laufzeit wechseln

Nutze `localeDirection(locale)` aus `@bonyad/ui/lib/locale`, um `'rtl'` oder `'ltr'` aus einem BCP-47-Tag abzuleiten, und aktualisiere `document.documentElement.lang`, `document.documentElement.dir`, `DirectionProvider` und `LocaleProvider` gemeinsam:

<!-- code 6 -->

Das Setzen von `lang` schaltet den schriftabhängigen Font-Stack um und teilt Hilfstechnologien mit, welche Aussprachestimme sie wählen sollen, während `dir` und `DirectionProvider` Layout und Portal-Positionierung spiegeln. Für Werte, die immer von links nach rechts laufen (E-Mails, Telefonnummern, API-Keys, SKUs), setze auf einem RTL-Screen `dir="ltr"` direkt am Eingabe- oder Textelement.

### Ziffern oder Kalender im Locale-Tag wählen

Mit BCP-47-Unicode-Erweiterungen wählst du einen anderen Kalender (`ca`) oder ein anderes Zahlensystem (`nu`), ohne die Sprache zu ändern:

<!-- code 7 -->

### Eingebaute UI-Texte (`@bonyad/ui/lib/ui-strings`)

`@bonyad/ui/lib/ui-strings` exportiert `UiStrings`, `enUiStrings`, `faUiStrings`, `UiStringsContext` und `useUiStrings()`. `LocaleProvider` wählt `faUiStrings` für `fa-*`-Locales, sonst `enUiStrings`, und mischt darüber alle `strings`-Überschreibungen, die du übergibst.

### Schriften nach Schriftsystem

`theme.css` weist Sprachen mit arabischer Schrift (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) die Schrift `--ui-font-fa` (YekanBakh) zu und allen anderen Sprachen `--ui-font-en` (Inter / Systemschrift) – immer anhand von `lang`, niemals anhand von `dir`. Für ein Schriftsystem, das keiner der beiden Stacks abdeckt (wie Japanisch), sprichst du `:lang(...)` nach dem Import von `@bonyad/ui/styles.css` direkt an:

<!-- code 8 -->

### Grenzen

- **Übersetzungen:** Nur englische und persische Texte werden mit `@bonyad/ui` und `@bonyad/ravand` ausgeliefert. Jede andere Sprache bringt eigene `strings` mit (und `uiStrings` in Ravand); fehlende Schlüssel fallen auf Englisch zurück.
- **Kalender:** `DatePicker` und `DateRangePicker` rendern Jalali- (`persian`) oder gregorianische Monatsraster. Kalender ohne eigenes Raster (wie Hijri oder Hebräisch) fallen auf den gregorianischen Kalender zurück, damit Picker und formatierter Datumstext übereinstimmen.

## Locale-bewusste Komponenten

`@bonyad/ui` liefert locale-bewusste Erweiterungen im Stil von shadcn, die flach neben den Basiskomponenten exportiert werden.

| Komponente                                      | Import                         | Wert-Vertrag                                        |
| ----------------------------------------------- | ------------------------------ | --------------------------------------------------- |
| `LocaleProvider` / `useLocale`                  | `@bonyad/ui/locale`            | Provider / Hook                                     |
| [`DatePicker`](/docs/ui/date-picker)            | `@bonyad/ui/date-picker`       | ISO `"yyyy-MM-dd"` \| `null`                        |
| [`DateRangePicker`](/docs/ui/date-range-picker) | `@bonyad/ui/date-range-picker` | `{ from: string; to?: string }` \| `null`           |
| [`JalaliCalendar`](/docs/ui/jalali-calendar)    | `@bonyad/ui/jalali-calendar`   | `Date` (Standard-DayPicker `selected` / `onSelect`) |
| [`NumberInput`](/docs/ui/number-input)          | `@bonyad/ui/number-input`      | `number \| null`                                    |
| [`NumberStepper`](/docs/ui/number-stepper)      | `@bonyad/ui/number-stepper`    | `number \| null`                                    |
| [`MoneyInput`](/docs/ui/money-input)            | `@bonyad/ui/money-input`       | `number \| null`                                    |
| [`PasswordInput`](/docs/ui/password-input)      | `@bonyad/ui/password-input`    | `string` (Standard-`value` / `onChange`)            |
| [`FileDropzone`](/docs/ui/file-dropzone)        | `@bonyad/ui/file-dropzone`     | `File[]`                                            |

Alle Eingabe-Erweiterungen folgen demselben Vertrag:

- **Kontrolliert oder unkontrolliert:** `value` / `defaultValue` / `onValueChange` (außer `PasswordInput`, das die Standard-`<input>`-Props `value` / `defaultValue` / `onChange` nutzt).
- **Props gehen an das fokussierbare Element:** `id` (für `FieldLabel htmlFor`), `name`, `aria-invalid`, `onBlur` und `disabled` verhalten sich in [`Field`](/docs/ui/field) genauso wie native Eingabefelder.
- **Schema-first-Validierung:** Komponenten erzwingen keine Fachregeln wie Min-/Max-Grenzen, Dateigrößenlimits oder Pflichtfeld-Meldungen. Halte diese Regeln im Formularschema (zum Beispiel Zod).

### `DatePicker` und `DateRangePicker`

Beide Picker richten sich bei Kalender, Monats- und Wochentagsnamen, Ziffern und erstem Wochentag nach `LocaleProvider` (`۱۰ آذر ۱۴۰۵` in `fa-IR`, `Dec 1, 2026` in `en-US`, `1. Dez. 2026` in `de-DE`). In jedem Fall verwenden `value` und `onValueChange` zeitzonensichere ISO-Datumsstrings (`"2026-12-01"`) oder `null` (`{ from, to? }` bei Zeiträumen).

- `placeholder` übernimmt den Wert aus den aktiven `UiStrings` (`Pick a date` / `'انتخاب تاریخ'`; `Pick a date range` / `'انتخاب بازهٔ تاریخ'`).
- `DateRangePicker` zeigt auf dem Desktop zwei Monate nebeneinander, mobil einen, und nutzt als `rangeSeparator` standardmäßig `' – '` (`' تا '` auf Persisch).
- `calendarProps` reicht beliebige Kalender-Props durch (wie `disabled={{ after: new Date() }}` oder `captionLayout="dropdown"`).
- Beim Öffnen des Popovers springt der Fokus direkt auf den gewählten Tag (oder heute).

<!-- code 9 -->

### `NumberInput`, `NumberStepper` und `useNumberInput`

Sie bauen auf `useNumberField` aus [raqam](https://github.com/47vigen/raqam) auf und rendern über shadcns `Input` (bzw. `InputGroup` bei `NumberStepper`). In jedem Locale akzeptieren sie persische (`۰–۹`), arabische (`٠–٩`) und lateinische (`0–9`) Ziffern, zeigen Ziffern und Trennzeichen gemäß `LocaleProvider` (oder einer eigenen `locale`-Prop) an und liefern eine JavaScript-`number` (oder `null`, wenn leer).

- `grouping`: fügt beim Tippen Tausendertrennzeichen ein (`1,250,000` in `en-US`, `1.250.000` in `de-DE`, `۱٬۲۵۰٬۰۰۰` in `fa-IR`) und bewahrt die Cursor-Position.
- `decimal`: erlaubt Nachkommastellen und schaltet `inputMode` von `'numeric'` auf `'decimal'`.
- `min`, `max`, `step`: ArrowUp / ArrowDown addieren `step` (mit Shift: ×10) und stoppen an den Grenzen; eingetippte Werte außerhalb werden beim Blur begrenzt.
- `useNumberInput` wird exportiert, damit du exakt dasselbe Verhalten in eigenen `<input>`-Wrappern nutzen kannst.

<!-- code 10 -->

### `MoneyInput`

Umschließt `useNumberInput` in einer [`InputGroup`](/docs/ui/input-group) mit aktiviertem `grouping` und einer Währungseinheit am Inline-End.

- `unit` nutzt standardmäßig das Symbol der `currency` aus `LocaleProvider` (zum Beispiel `€` für `EUR`, `$` für `USD`), `'تومان'` auf Persisch ohne gesetzte `currency` oder nichts, wenn beides fehlt. Übergib `unit` für ein eigenes Label oder einen beliebigen `React.ReactNode`.
- Währungen mit Untereinheiten (wie Cent) aktivieren `decimal` automatisch (`decimal={false}` schaltet es ab).

<!-- code 11 -->

### `PasswordInput`

Eine [`InputGroup`](/docs/ui/input-group) mit einem Passwort-`<input>` in `dir="ltr"` und einem Umschalt-Button zum Anzeigen/Verbergen am Inline-End mit `aria-pressed`.

- `toggleLabel` überschreibt das zugängliche Label des Umschalt-Buttons (Standard: `UiStrings['Show password']`).
- Verwendet die regulären `<input>`-Props (`value`, `defaultValue`, `onChange`, `autoComplete`).

### `FileDropzone`

Eine Drag-and-drop-Upload-Fläche mit Liste der gewählten Dateien, aufgebaut aus [`Empty`](/docs/ui/empty) und [`Item`](/docs/ui/item). Das native Datei-Input bleibt verborgen (`tabIndex={-1}`, `aria-hidden`), während `id` auf dem per Tastatur erreichbaren Trigger-Button liegt.

- `value` / `defaultValue` / `onValueChange`: `File[]`
- `accept`, `multiple` (Standard `false`), `disabled`
- Standard-Labels (`title`, `description`, `buttonLabel`, `removeLabel`) kommen aus den `UiStrings` des `LocaleProvider`, und Dateigrößen werden mit `Intl.NumberFormat` im aktiven Locale formatiert (`12 kB` in `en-US`, `۱۲ کیلوبایت` in `fa-IR`).

## Locale-Formatierungshelfer (`@bonyad/ui/lib/locale`)

Nutze in React-Komponenten bevorzugt `useLocale()` aus `@bonyad/ui/locale`. Außerhalb von React (Charts, Server, Tests) importierst du aus `@bonyad/ui/lib/locale`:

| Funktion           | Signatur                                                                          | Beispielausgabe                                                                     |
| ------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `createFormatters` | `(locale: string, opts?: { currency?: string }) => Formatters`                    | `createFormatters('de-DE', { currency: 'EUR' }).formatMoney(1250)` → `'1.250,00 €'` |
| `localeDirection`  | `(locale: string) => 'ltr' \| 'rtl'`                                              | `localeDirection('ar-EG')` → `'rtl'`, `localeDirection('de-DE')` → `'ltr'`          |
| `resolveLocale`    | `(locale: string) => { dateLocale, language, region, calendar, numberingSystem }` | `resolveLocale('fa-IR').calendar` → `'persian'`                                     |
| `moneyUnit`        | `(locale: string, currency?: string) => string \| undefined`                      | `moneyUnit('de-DE', 'EUR')` → `'€'`, `moneyUnit('fa-IR')` → `'تومان'`               |
| `toLatinDigits`    | `(value: string) => string`                                                       | `toLatinDigits('۰۹۱۲-٣٤٥')` → `'0912-345'`                                          |
| `isISODate`        | `(value: string) => boolean`                                                      | `isISODate('2026-12-01')` → `true`                                                  |
| `toISODate`        | `(date: Date) => string`                                                          | `toISODate(new Date(2026, 11, 1))` → `'2026-12-01'`                                 |
| `parseISODate`     | `(value: string) => Date`                                                         | `parseISODate('2026-12-01')` → `new Date(2026, 11, 1)`                              |

> **Warum `parseISODate` / `toISODate` wichtig sind:** JavaScripts `new Date('2026-12-01')` interpretiert reine Datumsstrings als UTC-Mitternacht, was in negativen UTC-Zeitzonen einen Tag zurückspringen kann. `formatDate`, `DatePicker`, `DateRangePicker`, `parseISODate` und `toISODate` interpretieren `yyyy-MM-dd` immer in lokaler Zeit, damit Kalenderauswahlen nie um einen Tag verrutschen.

## Persisch-Unterstützung

Persisch erhält eingebaute Texte (`faUiStrings` und `faRavandStrings`), die mitgelieferte Schrift YekanBakh, Jalali-Kalenderraster und rein persische Helfer.

### `JalaliCalendar`

Umschließt [`Calendar`](/docs/ui/calendar) mit `@daypicker/persian`: persische Monats- und Wochentagsnamen, persische Ziffern (`numerals="arabext"`), Wochenstart am Samstag und standardmäßig `dir="rtl"`. Alle Props von `react-day-picker` funktionieren weiter, und Ein- wie Ausgaben sind reguläre JavaScript-`Date`-Instanzen.

<!-- code 12 -->

### Rein persische Helfer (`@bonyad/ui/lib/persian`)

`@bonyad/ui/lib/persian` bleibt für rein persische Apps und persisch-spezifische Funktionen verfügbar (formatiert immer in `fa-IR`, plus `numberToWords` und `parseJalaliDate`):

| Funktion          | Signatur                                                                            | Beispielausgabe                                         |
| ----------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `toPersianDigits` | `(value: string \| number) => string`                                               | `toPersianDigits('ORD-1405')` → `'ORD-۱۴۰۵'`            |
| `formatNumber`    | `(value: number, options?: Intl.NumberFormatOptions) => string`                     | `formatNumber(1250000)` → `'۱٬۲۵۰٬۰۰۰'`                 |
| `formatMoney`     | `(value: number, opts?: { unit?: string }) => string`                               | `formatMoney(1250000)` → `'۱٬۲۵۰٬۰۰۰ تومان'`            |
| `numberToWords`   | `(value: number) => string`                                                         | `numberToWords(1250)` → `'هزار و دویست و پنجاه'`        |
| `formatDate`      | `(value: Date \| string \| number, options?: Intl.DateTimeFormatOptions) => string` | `formatDate('2026-12-01')` → `'۱۰ آذر ۱۴۰۵'`            |
| `parseJalaliDate` | `(value: string) => Date \| null`                                                   | `parseJalaliDate('۱۴۰۵/۰۹/۱۰')` → `Date` (`2026-12-01`) |
| `formatRelative`  | `(value: Date \| string \| number, now?: Date \| number) => string`                 | `formatRelative(threeHoursAgo)` → `'۳ ساعت پیش'`        |

`toLatinDigits`, `isISODate`, `toISODate` und `parseISODate` werden ebenfalls über `@bonyad/ui/lib/persian` re-exportiert.

## Mobile Layouts und lokale Label-Überschreibungen

Nutze `useIsMobile` für Verhalten, das sich unterhalb von 768 CSS-Pixeln ändern soll. Der Hook gibt beim ersten Render `false` zurück und liest das Viewport-Maß anschließend in einem Effect. Verwende für reines Layout responsives CSS, damit der erste Paint stabil bleibt.

Verschachtle einen `LocaleProvider` mit `strings`, um eingebaute Labels innerhalb einer Komponente oder eines Teilbaums zu überschreiben, ohne das äußere Locale zu verändern:

<!-- code 13 -->

## Nächste Schritte

- Erfahre, wie schriftabhängige Font-Stacks und logische Utilities funktionieren in [Styling & Theming](/docs/styling).
- Sieh dir die Regeln für RTL-/LTR-Tastaturnavigation und Screenreader an in [Barrierefreiheit](/docs/accessibility).
- Entdecke die Komponentendoku für [Date Picker](/docs/ui/date-picker), [Money Input](/docs/ui/money-input) und [File Dropzone](/docs/ui/file-dropzone).
