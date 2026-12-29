# Listen und Tabellen

`@bonyad/ravand/table` verbindet TanStack Table v9 (`createTableHook`) mit den Search-Parametern von TanStack Router und den Data-Table-Komponenten aus `@bonyad/ui`. Filter, Sortierung und Paginierung liegen in der URL, sodass Reloads, Browser-Verlauf und geteilte Links genau dieselbe Listenansicht bewahren.

## Aufbau einer servergestützten Liste

Jede servergestützte Liste folgt demselben Ablauf in vier Schritten:

1. **URL-Vertrag deklarieren** in `schemas.ts` mit `tableSearch(...)`.
2. **Search-Parameter validieren und bereinigen** auf der Route über `validateSearch` und `search: { middlewares: tableSearchMiddlewares(schema) }`.
3. **Search-Parameter auf API-Argumente abbilden** in `api.ts` mit `queryOptions`.
4. **Route mit der Tabelle verbinden** in `Page.tsx`, indem du `useTableSearch(route, schema)` in `useAppTable(...)` spreadest.

Speichere Filter, Sortierreihenfolge oder Seitennummern niemals in Reacts `useState`.

## Das URL-Schema mit `tableSearch` definieren

`tableSearch()` gibt ein Zod-Schema für Filter, Sortierung und Paginierung zurück. Ungültige Werte im Query-String fallen automatisch auf Standardwerte zurück, statt die Route abstürzen zu lassen.

<!-- code 1 -->

### Unterstützte Filter-Schemas

`table.DataTableToolbar` liest den Zod-Typ jedes Filters sowie `.meta({ label, options, placeholder })` aus und erzeugt das passende Steuerelement:

| Schema                              | Toolbar-Steuerelement                                                       | URL-Wert                          |
| ----------------------------------- | --------------------------------------------------------------------------- | --------------------------------- |
| `z.string().optional()`             | Textsuchfeld mit Debounce                                                   | `q=ORD-1001`                      |
| `z.enum([...]).optional()`          | Einfachauswahl-Dropdown (`options` ordnet Werte Labels zu)                  | `status=paid`                     |
| `z.array(z.enum([...])).optional()` | Facetten-Mehrfachauswahl im Popover                                         | `status=["paid","pending"]`       |
| `z.boolean().optional()`            | Ja/Nein-Auswahl                                                             | `active=true`                     |
| `z.number().optional()`             | `NumberInput`                                                               | `minTotal=500000`                 |
| `dateRange().optional()`            | `DateRangePicker` (Locale-Kalender: Jalali in `fa-IR`, sonst gregorianisch) | `createdAt=2026-01-01~2026-01-31` |

Optionen von `tableSearch`:

- `filters`: Zuordnung von URL-Schlüsseln zu Zod-Schemas.
- `sort`: erlaubte Sortierfelder (`sort=total` aufsteigend, `sort=-total` absteigend).
- `defaultSort`: Standard-Sortierstring wie `'-createdAt'`.
- `pageSize`: Standardanzahl Zeilen pro Seite (Standard `20`).
- `pageSizes`: Auswahloptionen im Paginierungs-Selektor (Standard `[10, 20, 50, 100]`).
- `pagination`: `'offset'` (Standard, 1-basiertes `page`) oder `'cursor'` (`cursor`-String).

## Das Schema an die Route hängen

Übergib `ordersSearch` an `validateSearch` und registriere `tableSearchMiddlewares(ordersSearch)`. Die Middleware entfernt Standardwerte (`page=1`, Standard-`pageSize` und `defaultSort`), sodass Links kurz bleiben (`/orders` statt `/orders?page=1&pageSize=10&sort=-createdAt`).

<!-- code 2 -->

## Search-State auf deine API abbilden

Halte die Übersetzung der Query-Parameter in `api.ts`, damit Backend-Parameternamen nie in Seiten auftauchen. Mit `parseDateRange()` zerlegst du einen `dateRange()`-String in `{ from, to? }`:

<!-- code 3 -->

## Spalten und Zellen definieren

Erstelle Spalten mit `createAppColumnHelper<T>()`, der Ravands vorregistrierte Header- und Zellkomponenten bereitstellt:

<!-- code 4 -->

Details zu Spalten:

- `header.DataTableColumnHeader` zeigt nur dann ein Menü für Aufsteigend/Absteigend/Ausblenden an, wenn die Spalten-ID im `sort`-Array von `tableSearch` steht (oder bei jeder sortierbaren Spalte einer In-Memory-Tabelle). Ergänze `meta: { label: '...' }` bei Spalten mit JSX-Header, damit das Spaltensichtbarkeits-Menü einen lesbaren Namen anzeigt.
- Eine Display-Spalte mit `id: 'actions'` bleibt beim horizontalen Scrollen automatisch am Inline-End fixiert.
- `selectColumn<T>()` ergänzt Auswahl-Checkboxen für die Seite und pro Zeile. Da `useAppTable` standardmäßig `row.id` als `getRowId` verwendet, überstehen Auswahlen Seitenwechsel.

Eingebaute Zellkomponenten (alle rendern `—` bei `null`, `undefined` oder `''`):

| Zelle              | Rendert                                                                              | Zusätzliche Props                                                              |
| ------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `cell.TextCell`    | Einfachen Text                                                                       | –                                                                              |
| `cell.LtrCell`     | Links-nach-rechts-Text in RTL (Codes, E-Mails, Telefonnummern)                       | `digits`                                                                       |
| `cell.NumberCell`  | Ziffern im Locale-Format mit Gruppierung (`tabular-nums`)                            | `options?: Intl.NumberFormatOptions`                                           |
| `cell.MoneyCell`   | Formatierten Geldbetrag für `locale` und `currency` (`$1,250.00`, `۱٬۲۵۰٬۰۰۰ تومان`) | `unit?: string`, `currency?: string`                                           |
| `cell.DateCell`    | Lokalisiertes Datum (`Dec 1, 2026`, `۱۰ آذر ۱۴۰۵`)                                   | `withTime?: boolean`                                                           |
| `cell.StatusCell`  | `@bonyad/ui/badge` mit zugeordnetem Label und Variante                               | `labels`, `variants?` (`default` \| `secondary` \| `destructive` \| `outline`) |
| `cell.BooleanCell` | Häkchen-/X-Icon mit Screenreader-Text                                                | `yes?`, `no?`                                                                  |

## Die Listenseite rendern

Spreade `useTableSearch(route, schema)` in `useAppTable`. Übergib `placeholderData: keepPreviousData` an `useQuery`, damit vorherige Zeilen samt Eck-Spinner sichtbar bleiben, während die nächste Seite oder ein Filter lädt.

<!-- code 5 -->

### Was jeder Tabellen-Baustein übernimmt

- `useTableSearch`: liest `pagination` und `sorting` aus der URL, navigiert mit `replace: true` und springt bei jeder Änderung von Filter, Sortierung oder Seitengröße auf Seite 1 zurück (oder leert `cursor`).
- `table.DataTableToolbar`: rendert Steuerelemente für jeden Filter in `tableSearch`, einen Filter-zurücksetzen-Button bei aktiven Filtern, optionale `actions` am Inline-End und das Menü für die Spaltensichtbarkeit (`viewOptions={false}` blendet es aus). Über eine Render-Funktion kannst du generierte Steuerelemente ersetzen und dabei Filter-Reset und Spaltenoptionen behalten:

<!-- code 6 -->

- `table.DataTable`: deckt jeden Query-Zustand automatisch ab – Skeleton-Zeilen bei `isPending`, eine Fehleransicht mit Wiederholen-Button über `ErrorsAdapter.toMessage`, eine leere Ansicht bei aktiven Filtern mit Filter-zurücksetzen-Button, eine ungefilterte leere Ansicht (`emptyTitle` überschreibt den Standardtext) sowie ein abgedunkeltes Lade-Overlay mit Spinner bei `isFetching && !isPending`.
- `table.DataTableSelectionBar`: erscheint nur, wenn über `selectColumn()` Zeilen markiert sind, zeigt Anzahl und Auswahl-aufheben-Button an und reicht `(rows, clear)` an deine Sammelaktionen weiter.

Sieh dir das [Offset-Listen-Rezept](/docs/recipes/offset-list) und das [Rezept für Sammel- und Zeilenaktionen](/docs/recipes/bulk-and-row-actions) an.

## Cursor-Paginierung

Für fortlaufende Feeds oder große Tabellen ohne Gesamtzeilenzahl setzt du `pagination: 'cursor'` in `tableSearch`. Die URL nutzt dann `cursor` statt `page`:

<!-- code 7 -->

Lass auf der Seite `rowCount` weg und übergib die Cursor der API an `table.DataTablePagination`:

<!-- code 8 -->

Übergib `prev: ''`, wenn die vorherige Seite die erste Seite ist (das entfernt `?cursor` aus der URL), und `null` oder `undefined`, um den Button zu deaktivieren. Siehe das [Cursor-Listen-Rezept](/docs/recipes/cursor-list).

`next` und `prev` nehmen auch eine Funktion an, etwa für eine API ohne vorherigen Cursor, bei der die Seite sich die besuchten Cursor merkt:

<!-- code 9 -->

Für eine wachsende Liste übergibst du das Ergebnis von `useInfiniteQuery` als `loadMore`. Ein einzelner Button zum Nachladen ersetzt dann Seiten und Seitengröße:

<!-- code 10 -->

## Zeilenaktionen und Sammelaktionen

Kombiniere `OrderRowActions` und `DataTableSelectionBar` bei destruktiven Aktionen mit `ConfirmButton` aus `@bonyad/ravand/dialog`:

<!-- code 11 -->

Rufe bei Sammelaktionen `clear()` (das zweite Argument von `DataTableSelectionBar`) auf, sobald die Mutation erfolgreich war, damit sich die Leiste nach dem Löschen der Zeilen schließt.

## In-Memory-Tabellen und eigene Zellen

Für kleine Tabellen in einem Detail-Tab oder Dialog, die weder URL-State noch Paginierung brauchen, rufst du `useAppTable({ columns, data })` direkt auf:

<!-- code 12 -->

Um projektspezifische Zellen oder Header zu registrieren, erweitere `ravandTableOptions` mit `createTableHook` aus TanStack Table v9 in `src/modules/Panel/table.ts`:

<!-- code 13 -->

Beachte, dass `@bonyad/ravand` auf TanStack Table v9 abzielt, wo der Tabellenzustand über `table.state` statt `table.getState()` gelesen wird. Alle Exporte findest du in der [Table-API-Referenz](/docs/ravand/table).
