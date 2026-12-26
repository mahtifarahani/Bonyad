# Erste Schritte

Baue ein Bestellformular mit gemeinsamen Feldern, Validierung, einem locale-bewussten Date Picker und einem Sprachumschalter. Sobald es läuft, ergänze `@bonyad/ravand` für ein vollständiges [Ravand-Admin-Panel](/docs/panel).

Hast du schon eine React-App? [Installiere die Pakete](#2-install-bonyad-ui-and-tailwind-css-v4) und behalte dein bestehendes Projekt. Nutzt dein Team bereits Bonyad, springe direkt zum [Formular-Beispiel](#6-build-your-first-form) oder [schließe dich einem laufenden Rollout an](/docs/adoption).

## Welche Pakete brauchst du?

Zwei Pakete landen in deiner App, und zwei sind Entwickler-Tools für alle, die Code schreiben (alle vier teilen sich eine Versionsnummer):

- **Website oder App bauen:** Starte mit `@bonyad/ui`. Wenn du mit einem KI-Assistenten codest (Claude Code, Cursor, Codex, ...), trage `@bonyad/ui-mcp` zusätzlich in dessen MCP-Konfiguration ein. Deine App läuft auch ohne – das Installieren eines MCP-Pakets allein bewirkt nichts, solange es nicht konfiguriert ist.
- **Admin-Panel bauen:** Ergänze `@bonyad/ui` um `@bonyad/ravand` (das `@bonyad/ui` um Routen, Tabellen, Formulare, Layouts und Dialoge erweitert) sowie `@bonyad/ravand-mcp` (CLI und MCP-Server). Ein Panel nutzt beide Pakete, richte daher für einen KI-Assistenten **beide** ein – `@bonyad/ui-mcp` und `@bonyad/ravand-mcp` (`@bonyad/ravand-mcp` enthält keine UI-Komponenten). Siehe [Ein Admin-Panel bauen](/docs/panel) und [Agenten, MCP-Server, CLI und Sketch](/docs/agents).

## Voraussetzungen

- **Node.js** 24 (empfohlen für das Vite-Setup unten)
- **React** 19 (`react` und `react-dom` `^19.0.0`)
- **Tailwind CSS** v4 (`tailwindcss` `^4.3.0`)

## 1. Eine Vite-App mit React und TypeScript erstellen

Falls du noch kein Projekt hast, lege eines mit Vite an:

<!-- code 1 -->

Du kannst genauso `npm` oder `yarn` verwenden – tausche einfach den Paketmanager in den Befehlen unten aus.

## 2. `@bonyad/ui` und Tailwind CSS v4 installieren

Installiere `@bonyad/ui`, seine Icon-Bibliothek (`@tabler/icons-react`), `tailwind-variants` für Klassenzusammenführung und Varianten im eigenen Code sowie das Tailwind-v4-Plugin für Vite:

<!-- code 2 -->

Wenn du mit einem KI-Assistenten arbeitest, füge `@bonyad/ui-mcp` auch zu dessen MCP-Konfiguration hinzu:

<!-- code 3 -->

## 3. Das Tailwind-Vite-Plugin aktivieren

Registriere `tailwindcss()` neben `react()` in `vite.config.ts`:

<!-- code 4 -->

## 4. Das Stylesheet importieren

Ersetze den Inhalt von `src/index.css` durch diesen einen Import:

<!-- code 5 -->

Stelle sicher, dass `src/main.tsx` die Datei `./index.css` importiert.

`@bonyad/ui/styles.css` ist das einzige Stylesheet, das deine App braucht. Es enthält bereits:

- `@import "tailwindcss"`, `tw-animate-css` und die Tailwind-Utilities von shadcn
- `@source '../'`, damit Tailwind die Komponenten von `@bonyad/ui` in `node_modules` automatisch scannt
- die hellen und dunklen OKLCH-Theme-Tokens, Radien, Schatten und Bewegungs-Tokens
- den mitgelieferten Variable-Font `YekanBakh` (`100`–`900`)
- Oberflächen-Feinschliff und Standard-Pointer-Cursor für interaktive Steuerelemente

Füge **kein** zusätzliches `@import "tailwindcss";` und keine `@source`-Direktive für `@bonyad/ui` hinzu. Sonst wird Tailwinds Ausgabe doppelt erzeugt und die Kaskadenreihenfolge gerät durcheinander.

## 5. Dokumentsprache, Richtung und Root-Provider festlegen

Bonyad funktioniert in jeder Sprache, RTL oder LTR. Schreibrichtung (`<html dir>` und `DirectionProvider`) und Sprache (`<html lang>` und `LocaleProvider`) werden getrennt eingestellt. Ohne Provider nutzen Komponenten standardmäßig Englisch (`en-US`), von links nach rechts.

Aktualisiere `index.html`:

<!-- code 6 -->

Für eine persische RTL-App schreibst du stattdessen `<html lang="fa" dir="rtl">`.

Umschließe deine App als Nächstes in `src/main.tsx` mit [`DirectionProvider`](/docs/ui/direction), `LocaleProvider`, [`TooltipProvider`](/docs/ui/tooltip) und [`Toaster`](/docs/ui/sonner):

<!-- code 7 -->

`DirectionProvider` legt die Schreibrichtung für Base UI fest und hält richtungsabhängige Komponenten – wie [`Calendar`](/docs/ui/calendar), [`Carousel`](/docs/ui/carousel), [`Sidebar`](/docs/ui/sidebar), [`Sheet`](/docs/ui/sheet) und [`Toaster`](/docs/ui/sonner) – synchron. `LocaleProvider` steuert unabhängig davon eingebaute Komponenten-Labels, Ziffern, Kalender und Währung (siehe [Sprachen und Richtung](/docs/persian) für Persisch, Deutsch und andere Sprachen).

> Wenn du ein Admin-Panel mit `@bonyad/ravand` baust, rendert `RavandProvider` automatisch `DirectionProvider`, `LocaleProvider`, `TooltipProvider` und `Toaster` für dich. Siehe [Ein Admin-Panel bauen](/docs/panel).

## 6. Dein erstes Formular bauen

Ersetze `src/App.tsx` durch das Beispiel unten. Es zeigt:

- Dynamisches Umschalten von Sprache, RTL/LTR (über `localeDirection`) sowie hellem/dunklem Modus, synchronisiert mit `<html>`, `DirectionProvider` und `LocaleProvider`
- Barrierefreie Formularfelder mit [`Field`](/docs/ui/field), `FieldLabel`, `FieldDescription` und `FieldError`
- Ein LTR-E-Mail-Feld auf einer RTL-Seite (`dir="ltr"`)
- Locale-bewusstes [`MoneyInput`](/docs/ui/money-input) (akzeptiert persische, arabische und lateinische Ziffern, liefert `number | null`)
- Locale-bewussten [`DatePicker`](/docs/ui/date-picker) (gregorianisch in `en-US`, Jalali in `fa-IR`, liefert immer einen ISO-String `"yyyy-MM-dd"`)
- Logische Tailwind-Utilities (`ms-auto`, `text-start`) und semantische Theme-Tokens

<!-- code 8 -->

Starte `pnpm dev`, öffne die lokale Server-URL und probiere das Formular direkt aus: Tippe persische Ziffern (`۲۵۰۰۰۰۰`) ins Betragsfeld ein, wähle ein Jalali-Datum per Tastatur und schalte zwischen RTL/LTR sowie hellem und dunklem Modus um.

## Grundlegende Konventionen

Wenn du shadcn/ui schon kennst, kannst du fast alles direkt übertragen. Behalte diese fünf Konventionen im Hinterkopf:

### 1. Ein Subpfad-Import pro Komponente

Es gibt keinen Root-Barrel-Export `@bonyad/ui`. Importiere jede Komponente über ihren eigenen Subpfad:

<!-- code 9 -->

| shadcn/ui                            | `@bonyad/ui`                  |
| ------------------------------------ | ----------------------------- |
| `@/components/ui/<name>`             | `@bonyad/ui/<name>`           |
| `@/hooks/use-mobile`                 | `@bonyad/ui/hooks/use-mobile` |
| `cn` aus `@/lib/utils`               | `cn` aus `tailwind-variants`  |
| `cva` aus `class-variance-authority` | `tv` aus `tailwind-variants`  |

### 2. Base-UI-Prop `render` statt `asChild`

`@bonyad/ui` baut auf Base-UI-Primitiven auf, nicht auf Radix UI. Es gibt keine `asChild`-Prop. Komponiere Trigger und polymorphe Elemente stattdessen über die `render`-Prop:

<!-- code 10 -->

Übergib immer `nativeButton={false}`, wenn `render` einen [`Button`](/docs/ui/button) durch ein Nicht-Button-Element (`a`, `span` oder einen Router-`Link`) ersetzt, damit Base UI Tastatur- und ARIA-Semantik korrekt hält.

### 3. Tabler-Icons mit `data-icon`

Verwende `@tabler/icons-react`. Markiere führende oder nachfolgende Icons in Buttons und Badges mit `data-icon="inline-start"` oder `data-icon="inline-end"`, damit der Abstand in RTL und LTR automatisch stimmt:

<!-- code 11 -->

### 4. Nur logische CSS-Klassen

Schreibe `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `border-s`, `rounded-e-*` und `text-start` statt physischer Klassen wie `ml-`, `right-` oder `text-left`. Die vollständige Zuordnung findest du unter [Styling & Theming](/docs/styling).

### 5. Eine einzelne Komponente lokal anpassen

Bearbeite niemals Dateien in `node_modules/@bonyad/ui`. Braucht eine App für eine bestimmte Komponente eigenes Markup, kopiere sie über die shadcn-CLI mit Bonyads Preset-Konfiguration (`@bonyad/ui/configs/components.json`, mit Stil `base-vega`, `rtl: true` und `tabler`-Icons) in dein Projekt:

<!-- code 12 -->

Bearbeite dann deine lokale Kopie und importiere alle übrigen Komponenten weiter aus `@bonyad/ui/<name>`.

## Häufige Stolperfallen

- **Direkt aus `@bonyad/ui` importieren:** `@bonyad/ui` hat keinen Root-Einstieg. Importiere immer `@bonyad/ui/<name>` (zum Beispiel `@bonyad/ui/button`).
- **`tailwindcss` doppelt importieren:** `@bonyad/ui/styles.css` enthält bereits `@import "tailwindcss"`. Entferne jedes doppelte `@import "tailwindcss"`, sonst geraten Utility-Reihenfolge und Theme-Überschreibungen durcheinander.
- **Abweichendes `dir` und `DirectionProvider` oder fehlender `LocaleProvider`:** Die Prop `direction` von `DirectionProvider` steht standardmäßig auf `"ltr"` und steuert nur Layout und Pfeiltasten. Wenn `<html dir="rtl">` gesetzt ist, aber `<DirectionProvider direction="rtl">` fehlt, öffnen sich Menüs, Sheets, Sidebars und Kalender auf der falschen Seite. Um eingebaute Texte, Ziffern, Währung und Kalender auf Persisch oder eine andere Sprache umzustellen, binde zusätzlich `LocaleProvider` ein.
- **`asChild` verwenden:** Base UI ignoriert `asChild` oder wirft einen Fehler. Nutze stattdessen `render={<... />}`.
- **`lucide-react`, `cva`, `clsx` oder `tailwind-merge` nutzen:** Bleib einheitlich bei `@tabler/icons-react` sowie `cn` / `tv` aus `tailwind-variants`.
- **Rohe Hex- oder Palettenfarben (`text-emerald-600`) verwenden:** Stelle Zustände über `color` auf [`Badge`](/docs/ui/badge) dar (`success`, `warning`, `info`, `destructive`) und nutze semantische Tokens wie `bg-card` und `text-muted-foreground`.

## Nächste Schritte

- Erfahre, wie Tokens, Schriften, dunkler Modus und logische Utilities zusammenspielen in [Styling & Theming](/docs/styling).
- Entdecke Sprach-Setup, locale-bewusste Datums-, Zahlen- und Geldeingaben sowie persische Helfer in [Sprachen und Richtung](/docs/persian).
- Prüfe WCAG-2.2-AA-Praxis und Tastaturmuster in [Barrierefreiheit](/docs/accessibility).
- Du baust ein vollständiges datengetriebenes Admin-Interface? Sieh dir [Ein Admin-Panel bauen](/docs/panel) an.
- Stöbere in den Komponenten-Referenzen, beginnend mit [Button](/docs/ui/button), [Field](/docs/ui/field) und [Date Picker](/docs/ui/date-picker).
