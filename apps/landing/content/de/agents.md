# Agenten, MCP-Server, CLI und Sketch

Bonyad liefert Dokumentation, Rezepte, Scaffolding und Lint-Prüfungen direkt an KI-Assistenten – aus derselben Build-Pipeline, die auch die Referenzdokumentation erzeugt. Alles bleibt synchron mit dem Quellcode in `@bonyad/ui`, `@bonyad/ravand` und `apps/demo`.

## MCP-Server verbinden

Bonyad stellt zwei schreibgeschützte [Model Context Protocol](https://modelcontextprotocol.io)-Server bereit. Jeder deckt sein eigenes Paket ab, und keiner wird in deiner App importiert:

- **`@bonyad/ui-mcp`**: macht einem KI-Assistenten `@bonyad/ui` bekannt (englische oder persische Komponentensuche, Beispiele, Doku zu `locale`/`persian`/`theme`-Helfern) und prüft das Ergebnis (`ui_doctor` / `bonyad-ui doctor`).
- **`@bonyad/ravand-mcp`**: liefert einem KI-Assistenten `@bonyad/ravand` samt getesteter Rezepte und TSDoc-Signaturen und bringt zusätzlich die `ravand`-CLI (`ravand add`, `ravand check`) mit, die mit oder ohne KI nützlich ist.

Allein das Installieren eines MCP-Pakets bewirkt noch nichts, bis du es in die MCP-Konfiguration deines Assistenten einträgst. Deine App läuft komplett ohne MCP-Server, und ein MCP-Server ersetzt niemals `@bonyad/ui` oder `@bonyad/ravand`.

- **Website oder App** (`@bonyad/ui`): konfiguriere `@bonyad/ui-mcp`.
- **Admin-Panel** (`@bonyad/ui` + `@bonyad/ravand`): konfiguriere **beide**, `@bonyad/ui-mcp` und `@bonyad/ravand-mcp` (`@bonyad/ravand-mcp` enthält keine UI-Komponenten).

Für Claude Code:

<!-- code 1 -->

Für Cursor, Windsurf, Codex oder `.mcp.json` (beide Server):

<!-- code 2 -->

Wenn du sie als Dev-Dependencies installierst (`pnpm add -D @bonyad/ui-mcp @bonyad/ravand-mcp`), kannst du die Binaries `bonyad-ui-mcp` und `bonyad-ravand-mcp` direkt ausführen. Im Bonyad-Monorepo selbst startet `.mcp.json` die gebauten Dateien (`packages/ui-mcp/dist/index.js` und `packages/ravand-mcp/dist/index.js`) nach `pnpm build`.

### Streamable-HTTP-Transport

Beide Pakete enthalten zusätzlich zustandslose Streamable-HTTP-Server für gehostete oder gemeinsam genutzte Umgebungen:

| Paket                | Binary                   | Standard-Port | Endpunkt & Health-Check        |
| -------------------- | ------------------------ | ------------- | ------------------------------ |
| `@bonyad/ui-mcp`     | `bonyad-ui-mcp-http`     | `PORT=3939`   | `MCP_PATH=/mcp`, `GET /health` |
| `@bonyad/ravand-mcp` | `bonyad-ravand-mcp-http` | `PORT=3940`   | `MCP_PATH=/mcp`, `GET /health` |

POST-Bodies sind auf 1 MiB begrenzt (413 bei zu großen Payloads, 400 bei ungültigem JSON). Keines der beiden HTTP-Binaries bringt Authentifizierung mit. Schalte TLS und Auth davor, wenn du sie über localhost hinaus erreichbar machst.

## `@bonyad/ui-mcp`-Tools

| Tool                 | Funktion                                                                                                                                                                                                                                                                                                                                       | Wichtige Argumente                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `ui_list_components` | Listet Komponenten nach Kategorie (reines shadcn vs. Bonyad-Erweiterung) sowie `locale`-, `persian`- und `theme`-Helfer auf                                                                                                                                                                                                                    | `kind` (`shadcn` \| `addition`), `category`, `includeRules`                           |
| `ui_find_component`  | Findet passende Komponenten und Helfer für englische oder persische Beschreibungen (mit Normalisierung, Stemming und Fuzzy-Matching)                                                                                                                                                                                                           | `need` oder `needs[]` (1–10), `limit`                                                 |
| `ui_get_component`   | Gibt Importpfad, Exporte, `tv`-Varianten, `data-slot`-Teile, Props und Beispiele zurück; löst auch `locale`, `persian`, Helfernamen (wie `formatMoney`) und `theme` auf                                                                                                                                                                        | `name` oder `names[]` (1–10), `detail` (`compact` \| `examples` \| `full`), `example` |
| `ui_doctor`          | Prüft ein App-Verzeichnis auf Abhängigkeiten, Stylesheet, `<html dir>` und `<html lang>`, Abgleich von `DirectionProvider`/`LocaleProvider`/`RavandProvider`, Subpfad-Importe, `render` von UI SDK statt `asChild`, Tabler-Icons, `tailwind-variants`, logische RTL-Klassen, Theme-Tokens, Icon-Buttons ohne Namen und kopierte shadcn-Dateien | `appDir` (absoluter Pfad), optional `files[]`                                         |

## `@bonyad/ravand-mcp`-Tools

| Tool                    | Funktion                                                                                                                                                  | Wichtige Argumente                                                                                                                                                                                          |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ravand_find`           | Gewichtete Suche über Rezepte, Exporte, Formularbindungen und Route-`staticData` auf Englisch oder Persisch, mit Hinweisen auf das nächste Tool           | `query`, `limit` (Standard `8`)                                                                                                                                                                             |
| `ravand_list_recipes`   | Listet alle lauffähigen Demo-Rezepte samt Dateianzahl auf                                                                                                 | `includeRules`                                                                                                                                                                                              |
| `ravand_get_recipe`     | Gibt die echten Demo-Dateien und Hinweise für ein Rezept zurück (`setup`, `offset-list`, `bulk-and-row-actions`, `cursor-list`, `form`, `tabs`, `denied`) | `slug`, optionaler Pfad-Teilstring-Filter `files[]`                                                                                                                                                         |
| `ravand_get_page_ideas` | Liefert Layout-Ideen aus echten Admin-Panels (Dashboard, Bericht, Liste, Detail, Warteschlange, Board, Einstellungen, Mobil): Optionen statt Templates    | `page` (weglassen für Einstiegsfragen und Seitentypen)                                                                                                                                                      |
| `ravand_get_api`        | Liefert TSDoc-Signaturen und Beispiele für Exporte, einen kompakten Modul-Index (`table`, `form`, …), `fields` / `field.<Name>` oder `staticData`         | `name` oder `names[]` (1–10), `includeTypes`                                                                                                                                                                |
| `ravand_scaffold`       | Erzeugt Feature-Moduldateien und Integrationshinweise, ohne auf die Festplatte zu schreiben                                                               | `feature`, `kinds[]` (`list`, `form`, `dialog`, `tabs`), `title`, `itemTitle`, `layout`, `client`, `locale` (beliebiges BCP-47-Tag, z. B. `fa-IR`, `en-US`, `de-DE`, `ar-EG`), `routing` (`file` \| `code`) |
| `ravand_check`          | Führt die Ravand-Strukturregeln auf einer App oder ausgewählten Pfaden unter `src/` aus                                                                   | `appDir` (absoluter Pfad), optional `files[]`                                                                                                                                                               |

Jedes Tool in beiden Servern ist schreibgeschützt (`readOnlyHint: true`), und beide Server bringen eingebaute `instructions` mit, damit Agenten wissen, wann welches Tool sinnvoll ist.

## `ravand`-CLI

`@bonyad/ravand-mcp` enthält außerdem die `ravand`-CLI für Entwickler und CI-Pipelines – basierend auf exakt demselben Scaffold- und Prüfercode wie die MCP-Tools:

<!-- code 3 -->

### Optionen von `ravand add`

`ravand add <list|form|dialog|tabs>... <Feature>` schreibt standardmäßig unter `src/`, überschreibt vorhandene Dateien nur mit `--force` und gibt die nächsten Integrationsschritte aus (etwa Platzhaltertypen ersetzen).

Ein Feature übernimmt Sprache, Routing und Layout vom Panel. Solange das Panel noch die von `ravand add panel` geschriebenen Dateien hat, registriert und erteilt der Befehl auch die Berechtigungen (`modules/Panel/auth.ts`), trägt codebasierte Routen in `router.ts` ein, schreibt Mock-Daten (`mocks/handlers/`) und nennt seine Änderungen. Hast du eine Datei umgebaut, gibt er stattdessen die einzufügenden Zeilen aus:

| Flag                     | Standard                                                                           | Zweck                                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--title <text>`         | Feature-Name                                                                       | Titel für Liste, Menü und Abschnitt                                                                                                                                                   |
| `--item-title <text>`    | Feature-Name im Singular                                                           | Singular-Bezeichnung für Erstellen-, Bearbeiten- und Detailansichten                                                                                                                  |
| `--layout <id>`          | Wie im Panel, sonst `(app)`                                                        | Geschützter Layout-Route-Ordner oder Eltern-Route-ID                                                                                                                                  |
| `--client <import>`      | `@/modules/API/client`                                                             | HTTP-Client-Modul, das `request` und `toSearchParams` exportiert                                                                                                                      |
| `--locale <bcp47>`       | `en-US` (oder `fa-IR`, wenn `--title`/`--item-title` persische Buchstaben enthält) | BCP-47-Locale (`fa-IR`, `en-US`, `de-DE`, `ar-EG`; Kurzformen `fa`/`en` funktionieren). `fa*` schreibt persische Labels; jedes andere Locale schreibt englische Labels zum Übersetzen |
| `--routing <file\|code>` | Wie im Panel, sonst `file`                                                         | Datei-Routen unter `src/routes/` oder `modules/<Feature>/routes.tsx` für codebasiertes Routing. Nur für ein neues Panel oder zum Überschreiben nötig                                  |
| `--dir <path>`           | `src`                                                                              | Ziel-Quellverzeichnis                                                                                                                                                                 |
| `--dry-run`              | `false`                                                                            | Erzeugte Dateien ausgeben, ohne zu schreiben                                                                                                                                          |
| `--force`                | `false`                                                                            | Vorhandene Dateien überschreiben                                                                                                                                                      |

Setze in einem eigenen codebasierten Router `trailingSlash: 'preserve'` in `createRouter`, damit Index-Tab-Links sauber durch den Type-Check kommen. Das generierte Panel hat es bereits.

### Regeln von `ravand check`

`ravand check [dir]` überspringt `mocks/`, `test/`, Test-/Story-Dateien sowie `*.gen.ts` und prüft strikte Architekturregeln:

| Regel             | Prüft                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `package-subpath` | Importiert nur `@bonyad/ravand/{app,router,table,form,layouts,dialog,agent}` und `@bonyad/ui/<name>`                                          |
| `module-import`   | Modulübergreifende, gemeinsame (`@/components`, `@/hooks`, `@/utils`) und Route-zu-Modul-Importe nutzen `@/...`; interne Importe sind relativ |
| `module-folder`   | Jedes Feature und jedes verschachtelte Untermodul unter `modules/` ist ein PascalCase-Ordner (`modules/<Feature>/modules/<Sub>/`)             |
| `route-file`      | Route-Dateien exportieren nur `Route` (keine Hooks, Komponenten oder Hilfsfunktionen)                                                         |
| `page-name`       | Hauptseite ist `modules/<Feature>/Page.tsx` (`<Feature>Page`); Unterseiten liegen in `modules/<Feature>/modules/<Sub>/Page.tsx`               |
| `component-file`  | Jede Komponente liegt in `components/<Name>/<Name>.tsx` mit einem Barrel-Export `index.ts` (außerhalb kopierter `components/ui`)              |
| `http-client`     | Nur `modules/<Feature>/api.ts` (oder ein Untermodul-`api.ts`) und `modules/API/` rufen den HTTP-Client oder `fetch` auf                       |
| `icons`           | Keine Importe aus `lucide-react` (nutze `@tabler/icons-react`)                                                                                |
| `class-utils`     | Kein `cva`, `clsx`, `tailwind-merge` oder `@/lib/utils` außerhalb kopierter `components/ui`                                                   |
| `escape-reason`   | Bewusste Ausnahmen müssen eine Begründung enthalten                                                                                           |

Um eine bewusste Ausnahme zu dokumentieren, füge einen Kommentar in der Zeile darüber (oder in derselben Zeile) hinzu:

<!-- code 4 -->

`ravand check` schaltet diese Zeile stumm und meldet die Gesamtzahl der Ausnahmen, damit Teams sie im Blick behalten können.

## Dateien direkt in den Paketen

Auch ohne MCP können Agenten in einer App die Dokumentation lesen, die in `node_modules` mitgeliefert wird:

- **`AGENTS.md`**: kompakte Anweisungsblöcke unter `node_modules/@bonyad/ui/AGENTS.md` und `node_modules/@bonyad/ravand/AGENTS.md`, bereit zum Kopieren oder Verlinken in der eigenen `AGENTS.md`.
- **Paket-`llms.txt` und Markdown-Doku**: `@bonyad/ui/llms.txt`, `@bonyad/ui/llms-full.txt`, `@bonyad/ui/docs/*` sowie die entsprechenden Exporte in `@bonyad/ravand` (`dist/llms.txt`, `dist/docs/fields.md`, `dist/docs/staticData.md`, `dist/docs/recipes/*.md`).
- **Skills**: TanStack-Intent-Skill-Definitionen unter `packages/ui/skills/` (`ui-setup`, `ui-components`, `ui-theme`) und `packages/ravand/skills/` (`ravand-setup`, `ravand-routes`, `ravand-list-page`, `ravand-form`, `ravand-dialogs`, `ravand-hotkeys`).

## Sketch

Sketch (`apps/sketch`) ist ein Chat-gesteuertes Prototyping-Tool für Admin-Panel-Screens, das direkt im Bonyad-Repository enthalten ist. Produktmanager oder Designer beschreiben einen Screen auf Persisch; ein Agent baut einen echten interaktiven Prototyp mit Beispieldaten und rendert eine Live-Vorschau neben dem Chat. Beteiligte können auf gerenderte Elemente zeigen, Kommentare hinterlassen, Texte direkt bearbeiten, zwischen Versionen wechseln und freigeben. Dabei entsteht eine klare `summary.md` der abgestimmten Spezifikation.

**Namensnennung**: Sketch basiert auf Sketch von Vigen & Mahdi ([47vigen.com](https://47vigen.com)), veröffentlicht unter der MIT-Lizenz mit Namensnennung (siehe `apps/sketch/LICENSE` und `apps/sketch/NOTICE`, die auch übernommene Komponenten aus `vercel-labs/fx0`, `dyad`, `react-grab`, `shadcn` und `motion-primitives` aufführen).

### Wie Sketch Bonyad nutzt

- **Echte Ravand-Panels**: Der Vorschau-Frame (`apps/sketch/preview/mini-panel.tsx`) führt eine TanStack-Router-App mit `RavandProvider`, `guard()` und `MainLayout` aus. Jeder Chat schreibt eine Demo unter `apps/sketch/demos/<chat>/` mit `example.tsx` und `files/` (`routes.tsx`, `modules/<Feature>/...`, `mock-api.ts`).
- **MCP-gestützter Agent**: Jede Sitzung verbindet sich mit beiden MCP-Servern `bonyad-ui` und `bonyad-ravand` und kann `apps/demo/src`, `packages/ui/src`, `packages/ravand/src` und `docs/` lesen.
- **Automatische Prüfungen bei jedem Schreibvorgang**: Sketch prüft erzeugte Dateien (`apps/sketch/server/lint/`) auf Subpfad-Importe, gültige Tabler-Icons, Theme-Tokens, logische RTL-Klassen, persische Texte und `ravand check`-Regeln und verifiziert die Live-Vorschau in Headless Chromium.

### Sketch lokal starten

Vom Root des Bonyad-Repositories aus:

<!-- code 5 -->

Trage `AGENT_BASE_URL`, `AGENT_API_KEY` und `AGENT_MODEL` (jeder Anthropic-kompatible Endpunkt) in `apps/sketch/.env.local` ein. Optionale Einstellungen sind `AGENT_EFFORT` (`low`, `medium`, `high`, `xhigh`, `max`) und `FIGMA_TOKEN`. Starte dann die App:

<!-- code 6 -->

Chat-Oberfläche und API laufen auf `http://localhost:6010`, der Live-Vorschau-Server auf `http://localhost:6011`. Chats, Snapshots und Agenten-Status werden unter `apps/sketch/.sketch/` gespeichert.

Um Sketch in Docker (inklusive Chromium und gebauter MCP-Server) auf Port `4222` (Vorschau auf `4223`) zu starten:

<!-- code 7 -->

## Weiterführende Guides

- Starte eine neue UI-App in [Deinen ersten Screen bauen](/docs/start).
- Verbinde Routing, Auth und Layouts mit Ravand in [Ein Admin-Panel bauen](/docs/panel).
- Folge einem schrittweisen Rollout-Plan in [Bonyad teamübergreifend einführen](/docs/adoption).
