# Bonyad-Dokumentation

Bonyad gibt Teams in einer Organisation eine gemeinsame Grundlage für Admin-Panels. Ein Team, das sein zweites Panel ausliefert, kann die Konventionen des ersten Panels für Navigation, Berechtigungen, Listen und Formulare direkt wiederverwenden.

## Einstiegspunkt wählen

- **[Deinen ersten Screen bauen](/docs/start)**. Richte React, Tailwind und Bonyad UI in einer neuen App ein. Prüfe, dass ein Formular in beiden Schreibrichtungen funktioniert.
- **[Ein Admin-Panel bauen](/docs/panel)**. Richte Ravand ein, verbinde den Router mit der Authentifizierung und füge ein geschütztes Layout hinzu.
- **[Bonyad teamübergreifend einführen](/docs/adoption)**. Lege fest, welche Konventionen gemeinsam gelten, und migriere ein bestehendes Panel Feature für Feature.
- **[Einen KI-Assistenten verbinden](/docs/agents)**. Gib deinem Editor Zugriff auf dieselben Komponenten und Rezepte, die dein Team nutzt.

## Wie die Pakete zusammenspielen

| Paket                | Was es liefert                                                                       | Hier starten                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `@bonyad/ui`         | Base-UI-Komponenten, ein gemeinsames Theme, locale-bewusste Eingaben und Formatierer | [Button](/docs/ui/button), [Date Picker](/docs/ui/date-picker), [Theme-Tokens](/docs/ui/theme) |
| `@bonyad/ravand`     | TanStack-Integration für Routing, Daten, Formulare und Dialoge                       | [App](/docs/ravand/app), [Router](/docs/ravand/router), [Layouts](/docs/ravand/layouts)        |
| `@bonyad/ui-mcp`     | Komponentensuche, Beispiele und UI-Prüfungen                                         | [UI-Tools](/docs/agents)                                                                       |
| `@bonyad/ravand-mcp` | Panel-Rezepte, Scaffolding und Strukturprüfungen                                     | [Ravand-Tools](/docs/agents)                                                                   |

## Die passende Schicht finden

| Schicht              | Was du konfigurierst                                  | Referenz                                                                                                  |
| -------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| App und Query        | Provider, Fehler-Mapping, Cache-Standards             | [App-API](/docs/ravand/app)                                                                               |
| Router und Auth      | Route-Kontext, Guards und typisierte Berechtigungen   | [Router-API](/docs/ravand/router), [Route-Metadaten](/docs/ravand/staticData)                             |
| Layouts und Tabs     | Navigation, Breadcrumbs und Detail-Tabs               | [Layouts-API](/docs/ravand/layouts), [Tabs-Rezept](/docs/recipes/tabs)                                    |
| Tabelle und Filter   | Spalten, Sortierung, URL-State und Paginierung        | [Table-API](/docs/ravand/table), [Cursor-Rezept](/docs/recipes/cursor-list)                               |
| Formular und Dialog  | Feldbindungen, Validierung und Modal-Zustand          | [Form-API](/docs/ravand/form), [Felder](/docs/ravand/fields), [Dialog-API](/docs/ravand/dialog)           |
| UI und Lokalisierung | Gemeinsame Tokens, Schreibrichtung und Formatierung   | [Styling](/docs/styling), [Sprachen und Richtung](/docs/persian), [Barrierefreiheit](/docs/accessibility) |
| MCP, CLI und Sketch  | Komponentensuche, Feature-Scaffolding und Prototyping | [Entwickler-Tools](/docs/agents)                                                                          |

## Eine Bestellung durch ein Panel verfolgen

Starte mit dem [Panel-Setup](/docs/recipes/setup). Baue eine [Bestellliste](/docs/lists), deren Filter auch nach einem Reload erhalten bleiben. Ergänze [Zeilen- und Sammelaktionen](/docs/recipes/bulk-and-row-actions) und verwende anschließend [dasselbe Bestellformular](/docs/forms) sowohl auf einer Route als auch in einem Dialog. Prüfe zuletzt, was Nutzende sehen, wenn ihnen eine [Berechtigung fehlt](/docs/recipes/denied).

Die Referenzseiten werden aus derselben Quelle erzeugt wie die MCP-Server. Die Rezepte zeigen die echten Dateien aus der [Demo-App](https://github.com/mahtifarahani/Bonyad/tree/main/apps/demo), samt Mock-API und persischen Beispieldaten. Ersetze den Mock-Transport und projektspezifische Importe, wenn du ein Rezept für deine App übernimmst.
