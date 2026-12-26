# Styling & Theming

`@bonyad/ui` stylt Komponenten mit Tailwind CSS v4, OKLCH-CSS-Custom-Properties und [tailwind-variants](https://www.tailwind-variants.org). Alles kommt über einen einzigen Stylesheet-Import (`@bonyad/ui/styles.css`), der direkt eine von HeroUI inspirierte helle und dunkle Farbpalette, abgestufte Oberflächen, schriftabhängige Font-Stacks, spürbares Druck-Feedback und WCAG-AA-Kontrast liefert.

## Aufbau von `@bonyad/ui/styles.css`

Der Import von `@bonyad/ui/styles.css` in der Einstiegs-CSS-Datei deiner App lädt die internen Schichten in fester Reihenfolge:

<!-- code 1 -->

Im Paket setzt dieser Einstieg folgende Teile zusammen:

1. **`globals.css`**: Importiert `tailwindcss`, `tw-animate-css` und `shadcn/tailwind.css`, deklariert `@custom-variant dark (&:is(.dark *));` und bildet semantische CSS-Variablen auf Tailwinds `@theme inline`-Tokens ab.
2. **`fonts.css`**: Registriert den mitgelieferten Variable-Font `YekanBakh` (`YekanBakh-VF.woff2`, Gewichte `100 900`, `font-display: swap`).
3. **`theme.css`**: Die einzige Marken-Datei. Definiert helle (`:root:not(.dark)`) und dunkle (`.dark`) OKLCH-Farbpaletten, Oberflächenstufen, Radien, Schatten, Bewegungs-Easing und schriftabhängige Font-Stacks (`--ui-font-fa`, `--ui-font-en`).
4. **`surfaces.css`**: Feinschliff für Komponenten mit Null-Spezifität (`:where(...)`) innerhalb von `@layer components`: leichte Druckskalierung, subtiler Glanz auf soliden Primär-Buttons, erhabene Modal-Schatten, Milchglas-Popups, federnde Switch-/Slider-Regler und `prefers-reduced-motion`-Fallbacks.
5. **`cursor.css`**: Stellt `cursor: pointer` für aktivierte interaktive Elemente wieder her (`button`, `[role="button"]`, Tabs, Menüeinträge, Checkboxen, Radios, Switches, Comboboxen, `label[for]`, `summary`, `select`) und überschreibt damit Tailwind v4s `cursor: default`-Reset auf Buttons.
6. **`@source '../'`**: Weist Tailwind CSS v4 an, die kompilierten Komponentenklassen von `@bonyad/ui` automatisch zu scannen.

Da jede Regel in `surfaces.css` mit `:where(...)` in `@layer components` steht, überschreibt jede Tailwind-Utility-Klasse in `className` (`@layer utilities`) sie sauber ohne Spezifitätskonflikte.

## Semantische Farbtokens

Verwende semantische Tailwind-Klassen (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`) statt hartkodierter Hex-Werte, `oklch(...)`-Literale oder roher Tailwind-Palettenfarben (`bg-blue-500`, `text-emerald-600`).

### Palette & Oberflächenstufen

Bonyad nutzt eine gezielte Abstufung von Flächen, damit sich Ebenen im hellen wie im dunklen Modus klar voneinander abheben:

- **Heller Modus:** dezenter kühler Hintergrund (`--background`) → reinweiße Karten, Eingaben und Popovers (`--card`, `--field-surface`, `--popover`) mit feinen Rahmen und weichen mehrschichtigen Schatten.
- **Dunkler Modus:** tiefer Hintergrund (`--background`) → abgehobene Karten (`--card`) → schwebende Popovers (`--popover`), jeweils mit feinen Rahmen und einem `1px`-Oberkanten-Highlight innen.

| Token                    | Utility-Beispiel            | Hell (`:root:not(.dark)`) | Dunkel (`.dark`)         | Rolle                                          |
| ------------------------ | --------------------------- | ------------------------- | ------------------------ | ---------------------------------------------- |
| `--background`           | `bg-background`             | `oklch(0.978 0.002 260)`  | `oklch(0.125 0.006 260)` | Seitenhintergrund                              |
| `--foreground`           | `text-foreground`           | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | Standard-Fließtext                             |
| `--card`                 | `bg-card`                   | `oklch(1 0 0)`            | `oklch(0.165 0.007 260)` | Karten und abgehobene Flächen                  |
| `--card-foreground`      | `text-card-foreground`      | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | Text in Karten                                 |
| `--popover`              | `bg-popover`                | `oklch(1 0 0)`            | `oklch(0.2 0.008 260)`   | Dialoge, Menüs, Popovers                       |
| `--popover-foreground`   | `text-popover-foreground`   | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | Text in Overlays                               |
| `--primary`              | `bg-primary`                | `oklch(0.488 0.217 262)`  | `oklch(0.66 0.18 256)`   | Markenakzent in kräftigem Blau                 |
| `--primary-foreground`   | `text-primary-foreground`   | `oklch(1 0 0)`            | `oklch(0.125 0.006 260)` | Text auf Primärflächen                         |
| `--secondary`            | `bg-secondary`              | `oklch(0.955 0.005 260)`  | `oklch(0.24 0.009 260)`  | Sanfte neutrale Fläche (`variant="secondary"`) |
| `--secondary-foreground` | `text-secondary-foreground` | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | Text auf Sekundärflächen                       |
| `--muted`                | `bg-muted`                  | `oklch(0.955 0.004 260)`  | `oklch(0.215 0.008 260)` | Dezente Füllungen und Bänder                   |
| `--muted-foreground`     | `text-muted-foreground`     | `oklch(0.5 0.012 260)`    | `oklch(0.71 0.01 260)`   | Sekundär- und Hilfstext (AA-Kontrast)          |
| `--accent`               | `bg-accent`                 | `oklch(0.955 0.006 260)`  | `oklch(0.25 0.01 260)`   | Hintergründe für Hover und aktive Elemente     |
| `--accent-foreground`    | `text-accent-foreground`    | `oklch(0.175 0.01 260)`   | `oklch(0.97 0.003 260)`  | Text auf Akzentfüllungen                       |
| `--destructive`          | `text-destructive`          | `oklch(0.535 0.215 25)`   | `oklch(0.72 0.17 22)`    | Fehler und destruktive Aktionen (AA-Kontrast)  |
| `--success`              | `text-success`              | `oklch(0.5 0.136 150)`    | `oklch(0.77 0.18 152)`   | Erledigt, freigegeben                          |
| `--warning`              | `text-warning`              | `oklch(0.53 0.133 53)`    | `oklch(0.82 0.155 75)`   | Erfordert Aufmerksamkeit                       |
| `--info`                 | `text-info`                 | `oklch(0.51 0.112 238)`   | `oklch(0.77 0.125 235)`  | In Bearbeitung, neutraler Hinweis              |
| `--border`               | `border-border`             | `oklch(0.905 0.004 260)`  | `oklch(1 0 0 / 8%)`      | Feine Trennlinien und Kartenrahmen             |
| `--input`                | `border-input`              | `oklch(0.88 0.006 260)`   | `oklch(1 0 0 / 12%)`     | Rahmen von Eingabefeldern                      |
| `--ring`                 | `ring-ring`                 | `var(--primary)`          | `var(--primary)`         | Fokusringe                                     |
| `--sidebar`              | `bg-sidebar`                | `oklch(0.985 0.002 260)`  | `oklch(0.14 0.007 260)`  | Hintergrund der Seitenleiste                   |

Zusätzlich zu den Standard-shadcn-Tokens definiert `theme.css` Steuerungs- und Interaktionstokens, die Komponenten intern nutzen:

- `--primary-hover`: Dunklere bzw. hellere Hover-Füllung für solide Primär-Buttons
- `--field-surface`: Feldhintergrund (`oklch(1 0 0)` hell, `oklch(1 0 0 / 3.5%)` dunkel)
- `--input-hover`: Hover-Rahmenfarbe bei Eingabefeldern und Outline-Buttons
- `--control-border-strong`: Rahmen mit mindestens 3:1 Kontrast für Checkboxen und Radios
- `--control-track`: Hintergrund der inaktiven Bahn bei Switches und Slidern
- `--overlay-scrim`: Abdunklung hinter Modals und Drawern (`oklch(0.2 0.015 260 / 24%)` hell, `oklch(0 0 0 / 55%)` dunkel)

### Statusfarben

`--success` (erledigt, freigegeben), `--warning` (erfordert Aufmerksamkeit), `--info` (in Bearbeitung) und `--destructive` (Fehler, Löschen) tragen immer eine Bedeutung, niemals bloße Dekoration. Alle erfüllen AA-Kontrast in beiden Themes. Ein hellerer `-soft`-Ton pro Farbe (`bg-success-soft/16`) tönt Badges und Alerts – nutze ihn mit Deckkraft, niemals als Textfarbe. [`Button`](/docs/ui/button), [`Badge`](/docs/ui/badge) und [`Alert`](/docs/ui/alert) nehmen sie über `color` entgegen, getrennt von der Form in `variant` (`default` solide, `secondary` sanft, `outline`, `ghost`, `link`), sodass beide frei kombinierbar sind. Ordne Fachzustände einer `color` zu:

<!-- code 2 -->

## Eine App umbranden

Um deine eigene Markenfarbe oder eigene Eckenradien festzulegen, überschreibe CSS-Custom-Properties **nach** `@import '@bonyad/ui/styles.css';`.

Beachte, dass `theme.css` die hellen Farbtokens in `:root:not(.dark)` statt direkt in `:root` definiert. Da `:root:not(.dark)` eine höhere Spezifität als `.dark` hat, überschreibe helle Farben in `:root:not(.dark)` (und dunkle Farben in `.dark`), damit helle Überschreibungen den dunklen Modus nie versehentlich überdecken:

<!-- code 3 -->

`--success`, `--warning`, `--info` und `--destructive` überschreibst du auf die gleiche Weise. Im hellen Modus solltest du auch den passenden `-soft`-Ton mitanpassen (`--success-soft`: gleicher Farbton, heller).

Bleib beim Rebranding bei `oklch(...)`-Werten und prüfe den WCAG-AA-Kontrast (mindestens `4.5:1` für Text auf `--primary` sowie für `--primary`-Links auf `--background` und `--card`). Die genauen Kontrastziele stehen unter [Barrierefreiheit](/docs/accessibility).

## Dunkler Modus

Der dunkle Modus wird über die Klasse `.dark` auf `<html>` gesteuert (`@custom-variant dark (&:is(.dark *));`). Schalte ihn über `document.documentElement.classList.toggle('dark', isDark)` um oder binde `next-themes` ein (das auch [`Toaster`](/docs/ui/sonner) ausliest):

<!-- code 4 -->

## Typografie & schriftabhängige Fonts

Bonyad pflegt zwei eingebaute Font-Stacks auf `:root`:

- `--ui-font-fa`: `'YekanBakh', ui-sans-serif, system-ui, ...` (YekanBakh ist in `@bonyad/ui` enthalten und wird nur geladen, wenn es gebraucht wird)
- `--ui-font-en`: `'Inter Variable', 'Inter', ui-sans-serif, system-ui, ..., 'YekanBakh', sans-serif` (lade Inter selbst, wenn du es statt der Systemschrift nutzen möchtest)

Der aktive Stack (`--ui-font-sans`) wechselt automatisch anhand des **`lang`-Attributs** des Elements nach Schriftsystem (`:lang(fa, ar, ur, ckb, ps, sd, ug)` erhält `--ui-font-fa`; jedes andere `[lang]` erhält `--ui-font-en`), **nicht** anhand von `dir`. Das ist Absicht:

- Eine `<span lang="en">API Key</span>`-Insel auf einer persischen oder arabischen Seite nutzt automatisch `--ui-font-en`.
- Ein `<Input dir="ltr" />`-Feld für Telefonnummern oder OTP-Codes auf einer `<html lang="fa">`-Seite behält die arabische Schrift ohne störenden Schriftwechsel.

Um einen dieser beiden Stacks in deiner App auszutauschen, lade deine Schriftdatei und überschreibe `--ui-font-fa` oder `--ui-font-en` auf `:root`. Für ein drittes Schriftsystem (wie Japanisch) sprichst du `:lang(...)` direkt an:

<!-- code 5 -->

Überschreibe `--font-sans` oder `--ui-font-sans` **nicht** direkt auf `:root`: `--font-sans` wird von Tailwinds `@theme inline` eingebettet und `--ui-font-sans` wird pro `:lang(...)`-Regel neu zugewiesen.

Auch die Typografie-Skala folgt `lang` nach Schriftsystem. Sprachen mit arabischer Schrift (`fa`, `ar`, `ur`, `ckb`, `ps`, `sd`, `ug`) erhalten 13 px für `text-xs`, größere Zeilenhöhen (`text-sm` ist 14/22 px statt 14/20 px) und keinen Zeichenabstand, weil Letter-Spacing verbundene Buchstaben aufbricht. Alle anderen Sprachen behalten die Tailwind-Standards. Dieselben Klassen `text-sm`, `leading-snug` und `tracking-tight` funktionieren sprachübergreifend. Um eine Größe zu ändern, setze ihr Token auf `:root`, zum Beispiel `--text-sm`.

## Radien, Schatten und haptische Bewegung

`theme.css` bildet semantische Radius-, Schatten- und Transition-Tokens direkt auf Tailwind-Utilities ab:

- **Radien:** `--radius` (`0.875rem`), `--radius-sm` (`0.5rem`), `--radius-md` (`0.625rem`), `--radius-lg` (`0.875rem`), `--radius-xl` (`1rem`), `--radius-2xl` (`1.25rem`) und `--field-radius` (`var(--radius-md)`).
- **Schatten:**
  - `shadow-xs` → `--shadow-field` (Eingaben, Outline-Buttons)
  - `shadow-sm` → `--shadow-surface` (Karten und Panels)
  - `shadow-md` → `--shadow-overlay` (Popovers, Menüs, Tooltips)
  - `shadow-lg` → `--shadow-overlay-lg` (Dialoge, Alert-Dialoge, Drawer)
  - `--shadow-primary`: weicher farbiger Schatten mit innerem Top-Highlight auf Primär-Buttons
- **Bewegung:**
  - `--ease-smooth`: `cubic-bezier(0.22, 1, 0.36, 1)` (Standard-Transition-Timing in Tailwind, `180ms`)
  - `--ease-spring`: `cubic-bezier(0.34, 1.36, 0.64, 1)` (Switch- und Slider-Regler)
  - `--ui-press-scale`: `0.97` (subtile Druckskalierung auf Buttons, Toggles und Paginierungs-Links)

Schwebende Popups (`PopoverContent`, `SelectContent`, `DropdownMenuContent`, `ComboboxContent`, `HoverCardContent` und Untermenüs) erhalten bei Browser-Unterstützung automatisch einen dezenten Milchglas-Hintergrund (`backdrop-filter: blur(18px) saturate(160%)`), während `--popover` deckend bleibt, damit der Textkontrast verlässlich bleibt. Alle Druckskalierungen und Feder-Übergänge schalten sich bei `@media (prefers-reduced-motion: reduce)` automatisch ab.

## Komponenten-Styles mit `tailwind-variants` schreiben

Verwende `cn` und `tv` aus `tailwind-variants` statt `class-variance-authority`, `clsx`, `tailwind-merge` oder eines lokalen `@/lib/utils`-Helfers:

<!-- code 6 -->

[`Button`](/docs/ui/button) und [`Toggle`](/docs/ui/toggle) unterstützen außerdem Base UIs funktionale Signatur `className={(state) => ...}` – Bonyad wertet die Funktion aus, bevor das Ergebnis an `tv` geht.

## RTL- und LTR-Layout mit logischen Utilities

Verwende in Layout- und Komponentencode niemals physische Links-/Rechts-Utilities. Tailwind CSS v4 bringt logische Utilities mit, die automatisch zwischen `dir="rtl"` und `dir="ltr"` spiegeln:

| Vermeiden (physisch)           | Verwenden (logisch)            | Bedeutung                                   |
| ------------------------------ | ------------------------------ | ------------------------------------------- |
| `ml-*`, `mr-*`                 | `ms-*`, `me-*`                 | Außenabstand Inline-Start / Inline-End      |
| `pl-*`, `pr-*`                 | `ps-*`, `pe-*`                 | Innenabstand Inline-Start / Inline-End      |
| `left-*`, `right-*`            | `start-*`, `end-*`             | Positionierung Inline-Start / Inline-End    |
| `border-l`, `border-r`         | `border-s`, `border-e`         | Rahmen Inline-Start / Inline-End            |
| `rounded-l-*`, `rounded-r-*`   | `rounded-s-*`, `rounded-e-*`   | Eckenradien Inline-Start / Inline-End       |
| `rounded-tl-*`, `rounded-tr-*` | `rounded-ss-*`, `rounded-se-*` | Ecken Start-Start / Start-End               |
| `rounded-bl-*`, `rounded-br-*` | `rounded-es-*`, `rounded-ee-*` | Ecken End-Start / End-End                   |
| `text-left`, `text-right`      | `text-start`, `text-end`       | Textausrichtung entlang der Schreibrichtung |

### Richtungsgebundene Icons und LTR-Inseln

- **Richtungsgebundene Icons** (Pfeile, Chevrons für „Weiter“ oder „Zurück“): verlass dich auf Bonyad-Komponenten, die sie bereits spiegeln (wie [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel) und [`Pagination`](/docs/ui/pagination)), oder setze `rtl:rotate-180` auf eigene Richtungs-Icons.
- **LTR-Inseln in RTL-Seiten**: umschließe von Natur aus links-nach-rechts geschriebene Daten – E-Mails, URLs, Telefonnummern, Tracking-Codes und Code-Snippets – mit `dir="ltr"`.

<!-- code 7 -->

## Nächste Schritte

- Vertiefe `LocaleProvider`, locale-bewusste Eingaben und persische Helfer in [Sprachen und Richtung](/docs/persian).
- Sieh dir an, wie das Theme WCAG-2.2-AA-Kontrast und Bewegungsstandards erfüllt in [Barrierefreiheit](/docs/accessibility).
- Entdecke gestylte Primitive wie [Button](/docs/ui/button), [Card](/docs/ui/card) und [Badge](/docs/ui/badge).
