# Barrierefreiheit

`@bonyad/ui` zielt auf **WCAG 2.2 AA** ab – in RTL- und LTR-Layouts, im hellen wie im dunklen Theme und mit vollständiger Tastaturbedienung. Jede Komponente baut auf [Base UI](https://base-ui.com)-Primitiven auf und wird mit automatischen `axe-core`-Audits im hellen und dunklen Modus, Unit-Tests für ARIA-Rollen und Namen sowie echten Browser-Tastaturtests in Chromium geprüft.

## Was `@bonyad/ui` für dich übernimmt

### Geprüfter WCAG-AA-Farbkontrast

Bonyads Standard-OKLCH-Theme (`@bonyad/ui/styles.css`) behebt Kontrastschwächen klassischer neutraler Themes, sodass Text WCAG AA (`4.5:1`) und Nicht-Text-Steuerelemente `3:1` in beiden Themes erfüllen:

- **Heller Modus:**
  - `--primary-foreground` auf `--primary`: `5.10:1` (`6.16:1` beim Hover)
  - `--primary` auf `--background`: `4.78:1`
  - `--secondary-foreground` auf `--secondary`: `16.6:1`
  - `--muted-foreground` auf `--muted`: `5.26:1` (`5.63:1` auf `--background`)
  - `--destructive` auf seiner sanften Tönung: `4.5:1+`
  - `--control-border-strong` (Checkboxen, Radios) auf Weiß: `3.64:1`
- **Dunkler Modus:**
  - `--primary-foreground` auf `--primary`: `6.42:1`
  - `--primary` auf `--card`: `6.13:1` (`5.75:1` auf `--popover`)
  - `--muted-foreground` auf `--popover`: `7.03:1`
  - `--destructive` auf seiner 20-%-Tönung: `4.9:1+`

Schwebende Popups behalten unter ihrem Milchglas-`backdrop-filter` ein deckendes `--popover`, damit der Textkontrast unabhängig vom darunter scrollenden Inhalt zuverlässig bleibt. Wenn du Theme-Tokens in deiner App überschreibst, prüfe diese Vordergrund-/Hintergrund-Paare erneut gegen die AA-Grenzwerte.

### Reduzierte Bewegung

`surfaces.css` respektiert `@media (prefers-reduced-motion: reduce)`. Wenn Nutzende reduzierte Bewegung bevorzugen, wird die aktive Druckskalierung (`scale: none`) bei Buttons, Toggles, Paginierungs-Links, Checkboxen, Radio-Elementen sowie Switch- und Slider-Reglern deaktiviert, und die Übergangsdauer der Regler sinkt auf `0.01ms`.

### Lokalisierte Screenreader-Labels

Wenn du deine App in `LocaleProvider` aus `@bonyad/ui/locale` (oder `RavandProvider` in einem Panel) einbettest, werden eingebaute zugängliche Labels automatisch anhand des aktiven `locale` lokalisiert (nicht anhand von `dir`). Dazu gehören Dialog-Schließen-Buttons (`Close` / `بستن`), Lade-Spinner (`Loading` / `در حال بارگذاری`), Paginierungs-Links, Carousel-Steuerungen und mobile Sidebar-Trigger. Englische und persische Texte sind eingebaut; für eine andere Sprache oder eigene Formulierungen übergibst du `strings` an `LocaleProvider` (oder `uiStrings` an `RavandProvider`). Setze `<html lang>` immer passend zum Inhalt (zum Beispiel `en`, `fa`, `de`, `ar`), damit Screenreader die richtige Stimme und Ausspracheregeln wählen (siehe [Sprachen und Richtung](/docs/persian)).

### RTL-Tastaturnavigation

Bonyad patcht Upstream-Primitive überall dort, wo die Tastaturbedienung in RTL sonst brechen würde:

- **[`Calendar`](/docs/ui/calendar) und [`JalaliCalendar`](/docs/ui/jalali-calendar):** Der DOM-Fokus folgt sauber dem aktiven Tag-Button von DayPicker (`ref` wird an `CalendarDayButton` weitergereicht), und die Pfeiltasten folgen der aktiven Schreibrichtung. In RTL springt `ArrowLeft` zum nächsten Tag und `ArrowRight` zum vorherigen Tag.
- **[`DatePicker`](/docs/ui/date-picker) und [`DateRangePicker`](/docs/ui/date-range-picker):** Wird das Popover per Tastatur geöffnet, wandert der Fokus direkt auf den gewählten Tag (oder heute) und beim Schließen zurück auf den Trigger-Button.
- **[`Carousel`](/docs/ui/carousel):** Horizontale Pfeiltasten folgen in RTL wie LTR der visuellen Reihenfolge der Folien.
- **[`NumberInput`](/docs/ui/number-input) und [`MoneyInput`](/docs/ui/money-input):** Beim Bearbeiten von Ziffern innerhalb einer Zahl mit Tausendertrennzeichen kehrt der Cursor vor dem nächsten Tastenanschlag exakt an die richtige Ziffernposition zurück.
- **[`FileDropzone`](/docs/ui/file-dropzone):** Hält das versteckte `<input type="file">` außerhalb der Tab-Reihenfolge (`tabIndex={-1}`, `aria-hidden`) und leitet `id` an den sichtbaren Trigger-Button weiter; gewählte Dateien erscheinen als `role="listitem"` in `ItemGroup` (`role="list"`) mit eigenen Entfernen-Labels pro Datei.
- **[`Sidebar`](/docs/ui/sidebar):** Lässt sich per Tastatur mit `Ctrl+B` / `Cmd+B` umschalten.

## Wichtige Muster in deiner App

Zugängliche Primitive brauchen trotzdem korrekte Semantik im Anwendungscode. Halte dich an diese Muster – jedes einzelne stammt direkt aus realen Barrierefreiheits-Audits.

### 1. `nativeButton={false}` übergeben, wenn `Button` einen Link rendert

Der [`Button`](/docs/ui/button) von Base UI nutzt standardmäßig native `<button>`-Semantik. Immer wenn du über die `render`-Prop ein Nicht-Button-Element wie `<a>`, `<span>` oder einen Router-`<Link>` renderst, ergänze `nativeButton={false}`:

<!-- code 1 -->

Ohne `nativeButton={false}` landen unpassende native Button-Attribute auf einem Link-Element.

### 2. Labels, Beschreibungen und Fehler über `Field` verknüpfen

Verbinde jedes Eingabefeld – auch `DatePicker`, `NumberInput`, `MoneyInput`, `PasswordInput` und `FileDropzone` – über übereinstimmendes `htmlFor` und `id` mit einem [`FieldLabel`](/docs/ui/field). Gib den Validierungszustand über `data-invalid` an `Field` und `aria-invalid` an das fokussierbare Steuerelement weiter und zeige Fehlermeldungen in `FieldError` an (das `role="alert"` rendert):

<!-- code 2 -->

### 3. Genau ein `<main>`-Landmark und klare Überschriften

- [`SidebarInset`](/docs/ui/sidebar) **ist** das `<main>`-Element der Seite. Verschachtle niemals ein zweites `<main>` in `SidebarInset`.
- Gib Navigations-Landmarks sprechende Namen (`<nav aria-label="Main navigation">`), wenn eine Seite mehr als ein `<nav>` enthält.
- Rendere genau ein `<h1>` pro Seite – auch in leeren Ansichten, auf 404-Seiten und bei Zugriffsverweigerung.

### 4. Jeden Dialog, jedes Popover und jeden reinen Icon-Button benennen

- Nimm in jedem [`Dialog`](/docs/ui/dialog) immer `DialogTitle` und in jedem [`AlertDialog`](/docs/ui/alert-dialog) immer `AlertDialogTitle` auf. Wenn das Design den Titel visuell ausblendet, nutze `className="sr-only"`, statt ihn wegzulassen.
- Gib jedem [`PopoverContent`](/docs/ui/popover) ohne eigene Überschrift ein `aria-label` (zum Beispiel `<PopoverContent aria-label="Filter options">`).
- Versieh reine Icon-Buttons immer mit einem `aria-label`:

<!-- code 3 -->

### 5. Spinner in Buttons als `aria-hidden` markieren

[`Spinner`](/docs/ui/spinner) rendert `role="status"` und ein lokalisiertes `aria-label` (`Loading` / `در حال بارگذاری`), damit er allein stehen kann. In einem Button, der bereits sichtbaren Text trägt, blendest du den Spinner für Hilfstechnologien aus und setzt stattdessen `aria-busy` auf den Button:

<!-- code 4 -->

### 6. Stabile Labels mit `aria-pressed` für Toggles nutzen

Halte bei binären Toggle-Buttons – wie einem Theme-Schalter, Filter-Toggle oder Passwort-Umschalter – **einen** stabilen zugänglichen Namen bei und teile den Zustand über `aria-pressed` mit, statt das Button-Label beim Klick zu ändern. [`PasswordInput`](/docs/ui/password-input) folgt genau diesem Muster (`aria-label={toggleLabel}` + `aria-pressed={visible}`).

### 7. Auswahl-Checkboxen in Tabellen beschriften

Gib in auswählbaren Tabellen oder Listen jeder Kopf- und Zeilen-[`Checkbox`](/docs/ui/checkbox) ein aussagekräftiges `aria-label`:

<!-- code 5 -->

## Barrierefreiheit in deiner App testen

Kombiniere zwei Prüfschichten, um Regressionen vor dem Release abzufangen:

### Komponententests (Vitest + Testing Library)

Frage Elemente über ihre zugängliche Rolle und ihren Namen ab (`getByRole`, `getByLabelText`) und steuere Interaktionen mit `userEvent.tab()` und `userEvent.keyboard()`, statt interne DOM-Knoten anzuklicken:

<!-- code 6 -->

### Seitenweite Audits (Playwright + `@axe-core/playwright`)

Führe `axe-core` in echtem Chromium im hellen und dunklen Modus aus, inklusive geöffneter Dialoge, Menüs und Popovers. Teste dabei auch Tastaturabläufe (wie Pfeiltasten im RTL-Kalender), die jsdom nicht simulieren kann:

<!-- code 7 -->

## Nächste Schritte

- Sieh dir das initiale Setup von `DirectionProvider`, `LocaleProvider` und `<html lang dir>` in [Erste Schritte](/docs/start) an.
- Prüfe alle OKLCH-Farbtokens und Styles für reduzierte Bewegung in [Styling & Theming](/docs/styling).
- Erfahre mehr über `LocaleProvider`, lokalisierte UI-Texte und locale-bewusste Eingaben in [Sprachen und Richtung](/docs/persian).
- Entdecke barrierefreie Formular- und Overlay-Primitive wie [Field](/docs/ui/field), [Dialog](/docs/ui/dialog) und [Popover](/docs/ui/popover).
