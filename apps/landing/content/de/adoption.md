# Bonyad teamübergreifend einführen

Starte mit einem Feature, das Teams immer wieder neu bauen. Eine Bestellliste eignet sich gut als Pilotprojekt, weil sie Navigation, Berechtigungen, Filter, Validierung und Mutationen berührt.

## Zuständigkeiten klären

| Entscheidung     | Organisationsweit teilen                                                    | Im Feature belassen                                      |
| ---------------- | --------------------------------------------------------------------------- | -------------------------------------------------------- |
| Visuelles Design | [Theme-Variablen](/docs/styling), Schriftarten je Sprache, Fokus-Stile      | Seiteninhalte und Feldlabels                             |
| Navigation       | [Geschütztes Layout](/docs/panel), Fehler-Adapter und Berechtigungsbegriffe | Route-Metadaten und erforderliche Berechtigung           |
| Daten            | QueryClient-Defaults und API-Fehler-Mapping                                 | Query-Keys, Schemas, Request-Parameter und Invalidierung |
| Bearbeitung      | [Formularfeld-Konventionen](/docs/ravand/fields) und Dialog-Verhalten       | Standardwerte, Validierungsregeln und Speicher-Mutation  |

Starte in jeder App mit einer einheitlichen Paketversion. Prüfe Versions-Updates immer gemeinsam mit den Smoke-Tests für das Pilot-Feature im selben Review.

## Einen bestehenden Screen migrieren

1. Halte eine funktionierende Listen-URL, eine gültige Bearbeitung und eine gesperrte Route fest. Nutze diese drei Fälle als Abnahmetests.
2. Installiere [Bonyad UI](/docs/start). Importiere das Stylesheet genau einmal am Einstiegspunkt der App und prüfe auf widersprüchliche CSS-Resets. Beschränke Marken-Überschreibungen auf dein eigenes App-Stylesheet.
3. Ersetze ein Feld nach dem anderen. Bei einem Geldbetrag speicherst du die Zahl im Formular-State und formatierst sie erst an der Oberfläche. Teste mit lateinischen, persischen und arabischen Ziffern. Siehe [Sprachen und Richtung](/docs/persian).
4. Nutzt die App bereits TanStack, verwende den vorhandenen QueryClient und Router weiter. Vergleiche deine Provider mit dem [Setup-Rezept](/docs/recipes/setup), bevor du Ravand hinzufügst. Lege keinen zweiten Client innerhalb eines Features an.
5. Halte Route-Dateien schlank. Requests und Schemas gehören in das Feature-Modul. Lagere gemeinsame Bearbeitungslogik in ein Bestellformular aus, das sowohl auf einer Seite als auch in einem [Dialog](/docs/ravand/dialog) gerendert werden kann.
6. Prüfe Berechtigungen immer in der API. Route-Guards steuern die Navigation und schützen keinen Backend-Endpunkt.

## Pilotprojekt vor dem Rollout prüfen

- Öffne den gespeicherten Link in einem neuen Tab. Stelle sicher, dass dieselben Filter, Sortierungen und die gleiche Seite aktiv sind.
- Speichere sowohl über die Seite als auch über den Dialog. Prüfe, dass sich die Liste aktualisiert und ein fehlgeschlagener Request den Entwurf erhält.
- Gehe die [Tastatur- und Barrierefreiheits-Checkliste](/docs/accessibility) in beiden Schreibrichtungen durch. Lass Schriftart, Datumsformate und Währungsangaben von Muttersprachlern prüfen.
- Wiederhole den Piloten bei einem zweiten Feature. Lass Hilfsfunktionen lokal, bis drei echte Seiten dasselbe Verhalten brauchen.

## Die Referenz-App starten

Verwende im [Repository](https://github.com/mahtifarahani/Bonyad) Node 24 und die im Root-Manifest festgelegte pnpm-Version.

<!-- code 1 -->

Öffne [das lokale Panel](http://localhost:5190). Die Demo nutzt MSW, sodass du Bestellungen, Cursor-paginierte Logs und eine gesperrte Berichtsseite ohne Backend prüfen kannst. Um Strukturprüfungen und End-to-End-Tests vom Repository-Root auszuführen, baue zuerst den Workspace.

<!-- code 2 -->
