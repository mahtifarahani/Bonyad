# Ein Admin-Panel mit Ravand bauen

`@bonyad/ravand` ergänzt `@bonyad/ui` für Admin-Panels. Es verbindet TanStack Router, TanStack Query, TanStack Table und TanStack Form mit `@bonyad/ui`, füllt TanStacks eigene Factories sinnvoll vor und ergänzt Panel-Chrome, Auth-Guards, URL-gestützte Listen, Formularfelder und imperative Dialoge, ohne TanStack-APIs zu verstecken. **`@bonyad/ui` ist erforderlich**, um `@bonyad/ravand` zu nutzen.

Importiere jedes Modul über seinen eigenen Subpfad – es gibt keinen Root-Export:

| Subpfad                  | Zweck                                                                                      | Referenz                                 |
| ------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------- |
| `@bonyad/ravand/app`     | `RavandProvider`, `createQueryClient`, `ErrorsAdapter`                                     | [App-Referenz](/docs/ravand/app)         |
| `@bonyad/ravand/router`  | Typisiertes `staticData`, `guard()`, `useCan`, `useMenu`, `useBreadcrumbs`, Standardseiten | [Router-Referenz](/docs/ravand/router)   |
| `@bonyad/ravand/layouts` | `MainLayout`, `MainLayoutError`, `PageLayout`, `TabLayout`                                 | [Layouts-Referenz](/docs/ravand/layouts) |
| `@bonyad/ravand/table`   | `useAppTable`, `tableSearch`, `useTableSearch`, Data-Table-Bausteine und Zellen            | [Table-Referenz](/docs/ravand/table)     |
| `@bonyad/ravand/form`    | `useAppForm`, `Form`, `FormActions`, `useLeaveGuard`, gebundene `field.*`-Eingaben         | [Form-Referenz](/docs/ravand/form)       |
| `@bonyad/ravand/dialog`  | `createModal`, `showModal`, `FormDialog`, `ConfirmButton`, `showConfirm`                   | [Dialog-Referenz](/docs/ravand/dialog)   |

## Installieren und konfigurieren

Falls du `@bonyad/ui` noch nicht eingerichtet hast, beginne mit [Deinen ersten Screen bauen](/docs/start). Ergänze dann `@bonyad/ravand` (mit `@bonyad/ui` und den TanStack-Peer-Abhängigkeiten) sowie `@bonyad/ravand-mcp` für die `ravand`-CLI (`ravand add`, `ravand check`):

<!-- code 1 -->

Wenn du mit einem KI-Assistenten arbeitest (Claude Code, Cursor, Codex, ...), trage **beide** MCP-Server in dessen Konfiguration ein – ein Panel nutzt sowohl `@bonyad/ui` als auch `@bonyad/ravand`, und `@bonyad/ravand-mcp` enthält keine UI-Komponenten (siehe [Agenten, MCP-Server, CLI und Sketch](/docs/agents) für `.mcp.json`):

<!-- code 2 -->

Importiere beide Stylesheets einmal in der CSS-Einstiegsdatei deiner App (zum Beispiel `src/styles/index.css`). `@bonyad/ui/styles.css` enthält bereits Tailwind, füge also kein weiteres `@import "tailwindcss"` hinzu.

<!-- code 3 -->

Konfiguriere das Vite-Plugin von TanStack Router mit `routeToken: '__layout'`, sodass Ordner-Layouts `__layout.tsx` heißen:

<!-- code 4 -->

## Fehler-Adapter und QueryClient

Bündle das Parsen von Backend-Fehlern in einer einzigen Datei (`src/modules/Panel/errors.ts`), damit Formulare, Tabellen, Bestätigungsdialoge und Toasts dieselbe Zuordnung nutzen:

<!-- code 5 -->

Übergib den Adapter an `createQueryClient({ errors })`. Du erhältst einen regulären TanStack-`QueryClient` mit passenden Panel-Defaults:

- Queries laden beim Fensterfokus nicht neu, wiederholen HTTP-4xx-Fehler nie (über `errors.toStatus`) und versuchen andere Fehler höchstens zweimal erneut.
- Mutationen werden nie automatisch wiederholt.
- Erfolgreiche Mutationen lesen `meta.successMessage` (zeigt einen Sonner-Toast) und `meta.invalidates` (invalidiert jeden Query-Key und wartet darauf).
- Fehlgeschlagene Mutationen zeigen einen Fehler-Toast, außer `meta.errorMessage === false`, `errors.toFieldErrors(error)` hat Feldfehler geliefert oder der Fehler wurde per `markErrorHandled(error)` als behandelt markiert (was `Form` und `ConfirmButton` aus Ravand automatisch tun).

<!-- code 6 -->

Übergib `config` an `createQueryClient({ errors, config })`, um beliebige `QueryClientConfig`-Optionen von TanStack zu überschreiben.

## Auth und typisierte Berechtigungen

Ravand speichert keine Tokens und keinen Benutzerzustand. Deklariere stattdessen einmal deine Berechtigungs-Union per Module Augmentation auf `@bonyad/ravand/router` – so fallen Tippfehler in `staticData.permission` oder `useCan()` schon beim TypeScript-Check auf – und stelle ein `RavandAuth`-Objekt bereit:

<!-- code 7 -->

Route-Guards steuern nur die Client-Navigation. Prüfe Berechtigungen immer zusätzlich an deinen Backend-Endpunkten.

## Router und Root-Provider

Erstelle QueryClient und Router in `src/router.ts`, übergib `{ queryClient, auth }` als Router-Kontext und registriere Ravands Standardseiten `PendingPage`, `ErrorPage` und `NotFoundPage`:

<!-- code 8 -->

Konfiguriere in `src/main.tsx` das Locale von Zod (nutze `z.config(z.locales.fa())` für persische Validierungsmeldungen) und umschließe `RouterProvider` mit `QueryClientProvider`:

<!-- code 9 -->

Binde `RavandProvider` in `src/routes/__root.tsx` innerhalb des Routers ein. Dadurch können Modals, die imperativ über `showModal` geöffnet werden, `Link`, `useNavigate` und andere Router-Hooks aufrufen.

<!-- code 10 -->

`RavandProvider` bindet `DirectionProvider`, `LocaleProvider`, `ThemeProvider`, `HotkeysProvider`, `ErrorsContext`, `ModalProvider` und Sonners `Toaster` zentral an einer Stelle ein – binde sie nicht ein zweites Mal separat ein. Standardmäßig verwendet er `locale="en-US"` und `dir={localeDirection(locale)}` (`"ltr"`). Für ein persisches RTL-Panel setzt du `<html lang="fa" dir="rtl">` und übergibst `locale="fa-IR"`. Für jede andere Sprache (wie Deutsch) übergibst du `locale="de-DE"`, `currency="EUR"`, `strings` (Texte von Ravand) und `uiStrings` (Texte von `@bonyad/ui`); fehlende Schlüssel fallen auf Englisch zurück. Siehe [Sprachen und Richtung](/docs/persian).

## Geschütztes Layout und Guards

Setze `guard()` genau einmal auf der pfadlosen geschützten Layout-Route `src/routes/(app)/__layout.tsx`:

<!-- code 11 -->

Über `bottomNavigation` (optional) auf `MainLayout` und `MainLayoutError` aktivierst du unterhalb von `md` eine animierte mobile Navigationsleiste am unteren Rand (`variant: 'floating' | 'docked'`, `maxItems`, `showMore`, `labelVisibility`) inklusive Apple-iOS-Safe-Area-Unterstützung (`viewport-fit=cover`). Weitere Menüpunkte wandern in einen „Mehr“-Button, der das mobile Sidebar-Sheet öffnet, und Routen können sich über `staticData.menu.bottom` ein- oder ausschließen.

Bei jeder Navigation unter `/(app)`:

1. Liefert `auth.isAuthenticated()` `false`, wirft `guard()` einen Redirect auf `${auth.loginPath}?redirect=<encoded current href>`.
2. Er prüft `staticData.permission` jeder passenden Route. Schlägt `auth.can(permission)` bei einer davon fehl, wirft er `AccessDeniedError`.
3. `MainLayoutError` bettet `ErrorPage` in `MainLayout` ein, sodass bei einer „Zugriff verweigert“-Ansicht die Seitenleiste sichtbar bleibt und Nutzende woandershin navigieren können.

`auth.isAuthenticated()` antwortet sofort. Kommt die Sitzung erst nach einer Anfrage zurück (ein Token im Speicher, ein Refresh-Cookie), gälte ein angemeldeter Benutzer nach dem Neuladen als abgemeldet. Mit `ready` wartet `guard()` zuerst darauf. Geben Sie jedes Mal dasselbe Promise zurück, denn `guard()` ruft es vor jeder Navigation auf. `refreshSession` soll normal enden, wenn niemand angemeldet ist, und nur fehlschlagen, wenn die Anfrage selbst fehlschlägt: Dann zeigt die Route ihre Fehlerseite.

<!-- code 12 -->

Wiederhole Routen-Zugriffsprüfungen niemals in Seitenkomponenten. Nutze `useCan()` ausschließlich für bedingte UI-Elemente wie Aktions-Buttons oder Spalten:

<!-- code 13 -->

Im [Setup-Rezept](/docs/recipes/setup) und im [Rezept für gesperrte Routen](/docs/recipes/denied) findest du die vollständigen Dateien aus der Demo-App.

## Route-Metadaten und Layouts

`@bonyad/ravand/router` erweitert `StaticDataRouteOption` von TanStack Router um fünf Felder:

| Feld                                                                                      | Verwendet von                                                                                                                                      |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title?: string`                                                                          | Seitenleisten-Label, Tab-Label, Breadcrumbs (`useBreadcrumbs`), `PageLayout`-Überschrift und `document.title`                                      |
| `icon?: RouteIcon`                                                                        | Tabler-Icon in `MainLayout` über `useMenu()`                                                                                                       |
| `permission?: Permission`                                                                 | Von `guard()` geprüft; Routen ohne Berechtigung werden in `useMenu()` und `TabLayout` ausgeblendet                                                 |
| `menu?: { order?: number; bottom?: boolean; shortTitle?: string; badge?: ComponentType }` | Fügt eine nicht-parametrisierte Route aufsteigend sortiert zur Seitenleiste hinzu; `badge` zeigt neben dem Titel eine Komponente, etwa eine Anzahl |
| `tab?: { order?: number; badge?: ComponentType }`                                         | Fügt eine Kind-Route als Link-Tab im `TabLayout` der Eltern-Route hinzu                                                                            |

### Bereichs-Layout (`__layout.tsx`)

Die `__layout.tsx` eines Ordners legt einen gemeinsamen Breadcrumb-Titel und eine bereichsweite Berechtigung für alle Kind-Routen fest:

<!-- code 14 -->

Lege verschachtelte Routen immer in Ordnern mit einer `__layout.tsx` ab statt als flache Dateien mit Punkten wie `orders.new.tsx` ohne `orders.tsx`-Layout – sonst greift ein Generator-Bug im TanStack-Router-Plugin.

### MainLayout

`MainLayout` rendert shadcns `Sidebar`, befüllt über `useMenu()` (mobil als `Sheet`), sowie einen `SidebarInset`-Header mit `SidebarTrigger`. Übergib `brand` für den Sidebar-Kopf und `toolbar` für Steuerelemente in der Kopfleiste wie ein Benutzermenü oder den Befehlspaletten-Trigger.

### PageLayout

`PageLayout` rendert ausschließlich den Seitenrahmen: eine `Breadcrumb`-Leiste aus `useBreadcrumbs()` bei verschachtelten Routen (aufeinanderfolgende gleiche Titel eines Layouts und seiner Index-Route werden zusammengefasst), das `<h1>` der Seite, optional `description`, `actions` und `children`. Außerdem aktualisiert es `document.title`. Breadcrumb-Links zu einer Liste, die `useRememberList('orders', search)` aufruft, öffnen sie mit den zuletzt benutzten Filtern, der Sortierung und der Seite.

<!-- code 15 -->

Für einen Chat, eine Karte oder ein Board macht `fill` die Seite genau so hoch wie den Bildschirm. Der scrollende Teil bekommt `min-h-0 flex-1 overflow-y-auto`:

<!-- code 16 -->

### TabLayout

Nutze `TabLayout` als Komponente einer Eltern-Route, deren Kind-Routen `staticData.tab` deklarieren. Jeder Tab rendert einen echten `<Link>`, sodass Tabs eigene URLs haben, der Browser-Verlauf funktioniert und Tabs, deren `permission` bei `useCan()` fehlschlägt, ausgeblendet werden, während `guard()` weiterhin den direkten URL-Zugriff blockiert.

<!-- code 17 -->

<!-- code 18 -->

Kind-Routen deklarieren `staticData.tab` und rendern nur ihren Tab-Inhalt (ohne ein weiteres `PageLayout`):

<!-- code 19 -->

Sieh dir das [Tabs-Rezept](/docs/recipes/tabs) für eine vollständige Detailansicht an.

## Empfohlene Projektstruktur

Ravand-Panels halten Route-Dateien schlank und organisieren Feature-Logik in rekursiven Ordnern unter `src/modules/<Feature>/`:

<!-- code 20 -->

Wichtige Konventionen, die [`ravand check`](/docs/agents) prüft:

- Route-Dateien exportieren nur `Route` – keine Hooks, Komponenten oder Datenabrufe.
- Seiten lesen Params und Search-Parameter über `getRouteApi(...)`, statt Route-Dateien zu importieren.
- Hauptseiten eines Features liegen in `modules/<Feature>/Page.tsx` (Export `<Feature>Page`); Unterseiten liegen in rekursiven PascalCase-Untermodulen `modules/<Feature>/modules/<Sub>/Page.tsx` (Export `<Feature><Sub>Page`, Singular erlaubt).
- Jede Komponente liegt in `components/<Name>/<Name>.tsx` mit einem Barrel-Export `index.ts` (außerhalb kopierter `components/ui`).
- Nur `modules/<Feature>/api.ts` (oder ein Untermodul-`api.ts`) und `modules/API/` rufen den HTTP-Client oder `fetch` auf.
- Importiere über Modulgrenzen hinweg (und aus gemeinsamem `@/components`, `@/hooks`, `@/utils`) per `@/...` und innerhalb eines Feature-Moduls über relative Pfade.

## Nächste Schritte

- Baue URL-gesteuerte Tabellen und Paginierung in [Listen und Tabellen](/docs/lists).
- Baue wiederverwendbare Formulare, Validierung und Dialoge in [Formulare und Dialoge](/docs/forms).
- Generiere Features per Scaffold und prüfe Konventionen automatisch mit [MCP-Servern, CLI und Sketch](/docs/agents).
