import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const deUiStrings: UiStrings = {
  breadcrumb: 'Brotkrumennavigation',
  Close: 'Schließen',
  'Command Palette': 'Befehlspalette',
  'Displays the mobile sidebar.': 'Zeigt die mobile Seitenleiste an.',
  'Go to next page': 'Zur nächsten Seite',
  'Go to previous page': 'Zur vorherigen Seite',
  Loading: 'Wird geladen',
  More: 'Mehr',
  'More pages': 'Weitere Seiten',
  Next: 'Weiter',
  'Next slide': 'Nächste Folie',
  pagination: 'Seitennummerierung',
  Previous: 'Zurück',
  'Previous slide': 'Vorherige Folie',
  'Search for a command to run...': 'Nach einem Befehl suchen...',
  Sidebar: 'Seitenleiste',
  'Toggle Sidebar': 'Seitenleiste umschalten',
  Alpha: 'Deckkraft',
  'Bottom edge': 'Untere Kante',
  'Bottom left corner': 'Untere linke Ecke',
  'Bottom navigation': 'Untere Navigation',
  'Bottom right corner': 'Untere rechte Ecke',
  Brightness: 'Helligkeit',
  'Caps Lock is on': 'Feststelltaste ist aktiv',
  'Choose file': 'Datei wählen',
  'Choose the month': 'Monat wählen',
  'Choose the year': 'Jahr wählen',
  carousel: 'Karussell',
  Clear: 'Leeren',
  Collapsed: 'Eingeklappt',
  "Couldn't load. Try again.": 'Laden fehlgeschlagen. Bitte erneut versuchen.',
  Decrease: 'Verringern',
  'Drop a file here': 'Datei hier ablegen',
  Expanded: 'Ausgeklappt',
  'Color code': 'Farbcode',
  'Crop area': 'Zuschnittbereich',
  Empty: 'Leer',
  'Enter a whole date': 'Vollständiges Datum eingeben',
  'Enter a whole time': 'Vollständige Uhrzeit eingeben',
  Flip: 'Spiegeln',
  'Go to next month': 'Zum nächsten Monat',
  'Go to previous month': 'Zum vorherigen Monat',
  Hue: 'Farbton',
  Increase: 'Erhöhen',
  'Left edge': 'Linke Kante',
  'Or choose one with the button below':
    'Oder über die Schaltfläche unten wählen',
  'Pick a color from the screen': 'Farbe vom Bildschirm aufnehmen',
  'Pick a date': 'Datum wählen',
  'Pick a date range': 'Zeitraum wählen',
  Presets: 'Farbvorgaben',
  Remove: 'Entfernen',
  Resize: 'Größe ändern',
  Options: 'Optionen',
  'Right edge': 'Rechte Kante',
  Rotate: 'Drehen',
  Saturation: 'Sättigung',
  'Search options': 'Optionen durchsuchen',
  Selected: 'Ausgewählt',
  slide: 'Folie',
  'Show options': 'Optionen anzeigen',
  'Show password': 'Passwort anzeigen',
  'Starts at {start}, lasts {duration}':
    'Beginnt bei {start}, dauert {duration}',
  Today: 'Heute',
  Finish: 'Fertig',
  Skip: 'Überspringen',
  '{value} of {max}': '{value} von {max}',
  '{value} of {max} stars': '{value} von {max} Sternen',
  'Already in the list': 'Bereits in der Liste',
  Invalid: 'Ungültig',
  'No results': 'Keine Ergebnisse',
  'No room for more': 'Kein Platz für weitere',
  Notifications: 'Benachrichtigungen',
  of: 'von',
  'Press Enter to add it': 'Zum Hinzufügen Enter drücken',
  Removed: 'Entfernt',
  Results: 'Ergebnisse',
  'This date is not available': 'Dieses Datum ist nicht verfügbar',
  'This time is not available': 'Diese Uhrzeit ist nicht verfügbar',
  'Top edge': 'Obere Kante',
  'Top left corner': 'Obere linke Ecke',
  'Top right corner': 'Obere rechte Ecke',
  Zoom: 'Zoom',
}

const de: LandingCopy = {
  meta: {
    title: 'Bonyad · React-Admin-Panels für jede Sprache, RTL oder LTR',
    description:
      'Baue React-Admin-Panels in jeder Sprache, RTL oder LTR, mit getrennter Sprache und Schreibrichtung. Gemeinsames Designsystem, TanStack-Routing, Rechte, Tabellen, Formulare und automatische Prüfungen.',
    sketchTitle: 'Sketch · Admin-Panels per Chat prototypisieren',
    sketchDescription:
      'Sketch ist ein Chat-Prototyping-Tool auf Basis von Bonyad. Beschreibe eine Seite in einfacher Sprache; ein Agent baut ein echtes Ravand-Panel mit Beispieldaten neben dem Chat.',
    benchmarkTitle: 'Benchmark · Admin-Panels mit KI auf Bonyad bauen',
    benchmarkDescription:
      'Vergleiche KI-generierte Admin-Panels mit Bonyad, react-admin, Refine und shadcn/ui auf dem Smartphone und im Browser.',
  },
  brand: 'Bonyad',
  uiStrings: deUiStrings,
  starPrompt: {
    title: 'Gefällt dir Bonyad?',
    action: 'Stern auf GitHub geben',
    later: 'Später',
  },
  nav: {
    mainLabel: 'Hauptnavigation',
    showcase: 'Live-Demo',
    workflow: 'Funktionen',
    agents: 'KI-Agenten',
    packages: 'Pakete',
    sketch: 'Sketch',
    benchmark: 'Benchmark',
    docs: 'Doku',
    quickstart: 'Installieren',
    github: 'GitHub',
    getStarted: 'Loslegen',
    languageLabel: 'Sprache wechseln',
    lightMode: 'Zum hellen Modus wechseln',
    darkMode: 'Zum dunklen Modus wechseln',
  },
  common: {
    copied: 'Kopiert',
    copyManual: 'Bitte manuell kopieren',
    pauseAnimation: 'Animation pausieren',
    playAnimation: 'Animation fortsetzen',
    pauseWaves: 'Wellen pausieren',
    resumeWaves: 'Wellen fortsetzen',
  },
  hero: {
    badge: 'Open Source für React',
    titleMain: 'Ein Fundament für',
    titleAccent: 'jedes Admin-Panel.',
    subtitle:
      'Routing, Berechtigungen, Formulare und Tabellen sind direkt bereit. Läuft in jeder Sprache, RTL oder LTR, mit getrennt einstellbarer Sprache und Richtung. Englisch und Persisch sind enthalten, plus automatische Prüfungen für Teams und KI-Agenten.',
    demoCta: 'Demo-Panel öffnen',
    secondaryCta: 'KI-Leitplanken ansehen',
    preview: 'Live-Vorschau',
    example: 'Beispiel',
    code: 'Code',
    order: 'Bestellformular',
    design: 'Designsystem',
    mcp: 'KI-Regeln',
    copyCode: 'Code kopieren',
    stats: {
      components: 'UI-Komponenten',
      fields: 'TanStack-Form-Felder',
      recipes: 'Lauffähige Panel-Rezepte',
      servers: 'MCP-Server',
    },
    playgroundControls: {
      language: 'Vorschausprache',
      direction: 'Vorschaurichtung',
    },
  },
  playground: {
    orderForm: {
      title: 'Neue Bestellung',
      saved: 'Gespeichert',
      draft: 'Entwurf',
      customerLabel: 'Kunde',
      customerDefault: 'Sara Mohammadi',
      totalLabel: 'Gesamtbetrag',
      deliveryLabel: 'Lieferdatum',
      expressLabel: 'Expressversand',
      submit: 'Bestellung anlegen',
    },
    design: {
      title: 'Ein Button im gesamten Panel',
      add: 'Hinzufügen',
      remove: 'Entfernen',
      qty: 'Menge',
      size: 'Größe',
    },
    mcp: {
      title: 'Beispiel einer Code-Prüfung',
      uiNote:
        'Ein Agent hat einen lokalen Button importiert. Der UI-Check verweist zurück auf das gemeinsame Designsystem.',
      ravandNote:
        'Ein Agent hat einen API-Aufruf in die Listenseite geschrieben. Ravand meldet das und zeigt, wohin Requests gehören.',
      connect: 'Agent verbinden',
    },
  },
  agents: {
    kicker: 'KI-Agenten & CLI',
    title: 'Team und KI-Agenten folgen denselben Regeln',
    p1: 'Dein Team hat Bestellungen gebaut. Jetzt soll ein Agent Kunden umsetzen. Über MCP findet er dieselben Komponenten, liest ihre Props und folgt echten Beispielen aus dem Demo-Panel.',
    p2BeforeRavand:
      'Ein CLI-Befehl aus @bonyad/ravand-mcp erzeugt 18 Dateien für jedes Modul. Vor dem Merge prüft ',
    p2Between: ' falsch platzierte Dateien und API-Aufrufe, und ',
    p2AfterUi: ' findet lokale Kopien gemeinsamer Komponenten.',
    mcpPointer:
      'Für ein Panel füge sowohl @bonyad/ui-mcp als auch @bonyad/ravand-mcp zur MCP-Konfiguration deines Assistenten hinzu. Deine App läuft auch ohne sie.',
    connect: 'Agent verbinden',
    prototype: 'Prototypen mit Sketch',
    moduleStructure: 'Modulstruktur',
    copyScaffold: 'Scaffold-Befehl kopieren',
    footnote:
      'Auswahl aus dem erzeugten Modul. Installiere @bonyad/ravand-mcp als Dev-Dependency für die CLI.',
  },
  workflow: {
    title: 'Alles, was jedes Panel braucht',
    subtitle:
      'Ravand verbindet TanStack Router, Query, Table und Form. Du behältst vertraute APIs und sparst die wiederkehrende Verkabelung auf jeder Seite.',
    viewImplementation: 'Implementierung ansehen',
    steps: [
      {
        num: '01',
        title: 'Genau diese Ansicht teilen',
        description:
          'Filter, Suche, Sortierung und Seitennummer bleiben in der URL. Filtere die Bestellungen und sieh, wie sich der Link ändert.',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'Formatierung aus der API heraushalten',
        description:
          'Eingaben folgen dem Locale: Jalali-Datum und persische Ziffern in fa-IR, gregorianisches Datum und lokale Trennzeichen sonst. Die API erhält immer eine Zahl und ein ISO-Datum.',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'Ein Formular auf Seite und im Dialog',
        description:
          'Nutze dasselbe Formular für die Vollansicht und schnelle Änderungen. Ändere eine Validierungsregel einmal – sie gilt an beiden Stellen.',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'Zugriff direkt auf der Route regeln',
        description:
          'Definiere eine Berechtigung einmal. Die Seitenleiste blendet gesperrte Seiten aus und der Route-Guard blockiert Direktlinks. Teste den Rollenwechsel.',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'Bestellungen durchsuchen',
      searchPlaceholder: 'Bestellungen suchen…',
      statuses: {
        all: 'Alle',
        paid: 'Bezahlt',
        pending: 'Offen',
        cancelled: 'Storniert',
      },
      columns: {
        id: 'ID',
        customer: 'Kunde',
        total: 'Betrag',
        status: 'Status',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: 'Keine passenden Bestellungen',
    },
    inputs: {
      title: 'Locale-bewusste Eingaben',
      subtitle: 'Daten und Beträge direkt API-tauglich',
      dateLabel: 'Lieferdatum',
      amountLabel: 'Rechnungsbetrag',
    },
    sharedForm: {
      title: 'Bestellung bearbeiten',
      subtitle: 'Dieses Formular im Dialog öffnen.',
      quickEdit: 'Schnell bearbeiten',
      dialogTitle: 'Bestellung schnell bearbeiten',
      dialogDescription:
        'Beim Speichern wird die Bestellung auf der Seite aktualisiert.',
      orderTitleLabel: 'Bestelltitel',
      orderTitleDefault: 'Jährlicher Team-Tarif',
      amountLabel: 'Betrag',
      saved: 'Gespeichert',
      saveChanges: 'Änderungen speichern',
    },
    permissions: {
      userRole: 'Benutzerrolle',
      viewer: 'Leser',
      admin: 'Admin',
      menu: 'Menü',
      orders: 'Bestellungen',
      customers: 'Kunden',
      reports: 'Berichte',
      available: 'Berichtsseite verfügbar',
      denied: 'Zugriff auf Berichte verweigert',
    },
  },
  stack: {
    title: 'Welche Pakete brauche ich?',
    subtitle:
      'Zwei Pakete kommen in deine App, zwei sind Werkzeuge für KI-Assistenten und CLI. @bonyad/ravand ergänzt @bonyad/ui für Admin-Panels.',
    rolloutLink: 'Bonyad über Teams ausrollen',
    versionNote:
      'Alle vier Pakete teilen sich eine Versionsnummer; halte sie auf derselben Version.',
    chooserLabel: 'Wähle aus, was du baust',
    paths: {
      app: {
        label: 'Website oder App',
        summary:
          'Nutze @bonyad/ui für Komponenten und Theme – und @bonyad/ui-mcp, wenn du mit KI-Assistent entwickelst.',
        appNote:
          'Laufzeit-Abhängigkeiten für jede App mit React 19 und Tailwind CSS v4.',
        mcpNote:
          'Trage @bonyad/ui-mcp in die MCP-Konfiguration deines Assistenten ein, damit er alle Komponenten kennt und ui_doctor ausführt.',
      },
      panel: {
        label: 'Admin-Panel',
        summary:
          'Ergänze @bonyad/ui um @bonyad/ravand und richte beide MCP-Server für deinen KI-Assistenten ein.',
        appNote:
          '@bonyad/ravand benötigt @bonyad/ui sowie die TanStack-Peer-Pakete.',
        cliLabel:
          'Optionale Dev-Dependency für die ravand-CLI (ravand add, ravand check):',
        mcpNote:
          'Ein Panel nutzt ui und ravand zugleich – dein Assistent braucht daher beide Server. @bonyad/ravand-mcp enthält keine UI-Komponenten.',
      },
    },
    groups: {
      inApp: 'In deiner App',
      forAssistant: 'Für deinen KI-Assistenten',
      claudeCode: 'Claude Code',
      otherAssistants: 'Andere Assistenten (Cursor, Codex, .mcp.json)',
      mcpDisclaimer:
        'Ein MCP-Paket allein bewirkt nichts, bis es in der MCP-Konfiguration des Assistenten steht. Deine App läuft auch ohne sie – füge sie hinzu, wenn du mit einem KI-Assistenten codest.',
    },
    pairsTitle: 'Wie die vier Pakete zusammengehören',
    pairs: {
      ui: 'Komponenten & Theme',
      panel: 'Admin-Panel-Schicht',
    },
    whenLabel: 'Wann',
    goesWithLabel: 'Passt zu',
    copyAppCommand: 'App-Installationsbefehl kopieren',
    copyCliCommand: 'CLI-Installationsbefehl kopieren',
    copyClaudeCommand: 'Claude-Code-Befehl kopieren',
    copyMcpJson: 'mcpServers-JSON kopieren',
    packages: {
      '@bonyad/ui': {
        role: 'App-Abhängigkeit',
        what: 'shadcn/ui-Komponenten auf UI SDK, Theme-Tokens und locale-bewusste Eingaben für jede Sprache, RTL oder LTR.',
        when: 'Immer – hier anfangen.',
        goesWith: 'Ergänze @bonyad/ui-mcp, wenn du einen KI-Assistenten nutzt.',
      },
      '@bonyad/ui-mcp': {
        role: 'KI-Assistent · MCP',
        what: 'Macht deinem KI-Assistenten @bonyad/ui-Komponenten, Props und Beispiele bekannt und startet ui_doctor.',
        when: 'Beim Entwickeln mit KI-Assistent (wird nie in der App importiert).',
        goesWith:
          'Neben @bonyad/ui; bei Panels auch @bonyad/ravand-mcp ergänzen.',
      },
      '@bonyad/ravand': {
        role: 'App-Abhängigkeit',
        what: 'Ergänzt @bonyad/ui für Admin-Panels: Routen, URL-Tabellen, Formulare, Layouts und Dialoge auf TanStack.',
        when: 'Wenn du ein Admin-Panel baust.',
        goesWith: 'Benötigt @bonyad/ui.',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP & CLI',
        what: 'Gibt deinem KI-Assistenten getestete @bonyad/ravand-Rezepte und liefert die ravand-CLI (ravand add, ravand check).',
        when: 'Mit @bonyad/ravand – als MCP für KI oder als Dev-Dependency für die CLI ohne KI.',
        goesWith: 'Neben @bonyad/ravand und @bonyad/ui-mcp.',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'Admin-Panels per Chat prototypisieren',
    subtitle:
      'Beschreibe einen Screen in klaren Worten, sieh live zu, wie ein echtes Ravand-Panel entsteht, klicke auf jedes Element für Kommentare und betreibe es lokal mit deinem eigenen KI-Key.',
    seeSketch: 'Sketch ansehen',
    runLocally: 'Lokal starten',
    terminalTitle: 'Sketch auf deinem Rechner starten',
    copyLabel: 'Sketch-Startbefehle kopieren',
    steps: [
      'Klone das Repository und baue die Workspace-Pakete.',
      'Kopiere die Env-Datei und hinterlege deinen API-Key in apps/sketch/.env.local.',
      'Starte Sketch mit pnpm --filter @bonyad/sketch dev.',
      'Öffne http://localhost:6010 im Browser.',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'Beschreibe eine Seite.',
    titleAccent: 'Erhalte ein echtes Panel.',
    subtitle:
      'Sketch ist ein Chat-Prototyping-Tool auf Basis von Bonyad. Beschreibe eine Seite in einfacher Sprache; ein Agent baut ein echtes Ravand-Panel mit Beispieldaten, und die Live-Vorschau läuft direkt daneben.',
    open: 'Sketch öffnen',
    runLocally: 'Sketch starten',
    guide: 'Anleitung lesen',
    stepsTitle: 'Von einem Satz zum freigegebenen Screen',
    steps: [
      {
        title: 'Beschreiben',
        body: 'Schreibe, was die Seite tun soll, und hänge eine Swagger-Datei, eine Tabelle oder einen Screenshot an.',
      },
      {
        title: 'Bauen',
        body: 'Der Agent liest Bonyads Rezepte und Komponenten per MCP und schreibt ein echtes Ravand-Modul.',
      },
      {
        title: 'Verfeinern',
        body: 'Zeige auf ein Element, kommentiere, bearbeite Texte direkt und springe zwischen Versionen zurück.',
      },
      {
        title: 'Freigeben',
        body: 'Die Freigabe erstellt eine klare Zusammenfassung der Vereinbarung für dein Team.',
      },
    ],
    featuresTitle: 'Auf demselben Fundament wie dein Panel',
    features: [
      {
        title: 'Echte Ravand-Panels',
        body: 'Jede Demo ist eine TanStack-Router-App mit Menüs, Rechten, Listen und Formularen – derselbe Code, den dein Team ausliefert.',
      },
      {
        title: 'Bei jeder Änderung geprüft',
        body: 'Importe, Icons, Theme-Tokens, logische Klassen, Locale-Setup und ravand check laufen vor jedem Vorschau-Update.',
      },
      {
        title: 'Dein eigener KI-Key',
        body: 'Verbinde jeden Anthropic-kompatiblen Endpunkt. Der Schlüssel bleibt im Browser; der Server speichert ihn nie.',
      },
      {
        title: 'Hell, dunkel und mobil',
        body: 'Die Vorschau enthält Befehlspalette, Theme-Umschalter und mobile Navigationsleiste eines echten Bonyad-Panels.',
      },
    ],
    runTitle: 'Selbst starten',
    runSubtitle:
      'Sketch braucht Node und Chromium. Klone das Repo, trage deinen Endpunkt in .env.local oder in der App ein und starte es.',
    credit: 'Basierend auf Sketch von Vigen & Mahdi (47vigen.com)',
    demo: {
      caption:
        'Animierte Sketch-Vorschau: Ein Prompt fragt nach einer Bestellliste, der Agent baut ein Live-Ravand-Panel mit Seitenleiste, Toolbar und Tabelle, ein Klick auf den Erstellen-Button öffnet einen Kommentar, der Agent aktualisiert den Button und die Ansicht wird freigegeben.',
      appName: 'Sketch',
      threadTitle: 'Bestellpanel',
      route: '/orders',
      stages: ['Prompt', 'Aufbau', 'Kommentar', 'Freigegeben'],
      prompt: 'Eine Bestellliste mit Suche, Statusfilter und Erstellen-Button',
      composerPlaceholder: 'Seite beschreiben oder Änderung anfragen…',
      waitingTitle: 'Live-Vorschau',
      waitingBody: 'Dein Ravand-Panel erscheint hier',
      buildSteps: [
        'Bonyad-Rezepte lesen',
        'Bestellmodul schreiben',
        'Vorschau prüfen',
      ],
      buildDone: 'Bestellpanel ist bereit.',
      selectHint: 'Element anklicken, um zu kommentieren',
      selectActive: '1 Element ausgewählt',
      pinChip: '#1 · Erstellen-Button',
      comment: 'Mach diesen Button primär und nenn ihn Neue Bestellung',
      fixStep: 'Toolbar-Button aktualisieren',
      fixDone: 'Button-Stil und Beschriftung aktualisiert.',
      approved: 'Freigegeben',
      approvedNote: 'Zusammenfassung fürs Team gespeichert',
      panel: {
        brand: 'Bonyad',
        nav: ['Übersicht', 'Bestellungen', 'Kunden'],
        heading: 'Bestellungen',
        search: 'Bestellungen suchen…',
        filter: 'Status: Alle',
        ctaBefore: 'Erstellen',
        ctaAfter: 'Neue Bestellung',
        columns: ['Bestellung', 'Kunde', 'Status'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: 'Bezahlt',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: 'Offen',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: 'Storniert',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  faq: {
    title: 'Häufige Fragen',
    items: [
      {
        question: 'Was ist Bonyad?',
        answer:
          'Bonyad ist eine quelloffene Grundlage unter MIT-Lizenz für React-Apps und Admin-Panels. @bonyad/ui liefert die shadcn/ui-Komponenten auf UI SDK als Paket, mit Theme und Eingabefeldern, die sich nach der Sprache richten. @bonyad/ravand ergänzt die Panel-Ebene auf TanStack: Routen, Berechtigungen, Tabellen, Formulare, Layouts und Dialoge.',
      },
      {
        question:
          'Was ist der Unterschied zum Kopieren von shadcn/ui in mein Projekt?',
        answer:
          'Namen, Props und Markup der Komponenten sind die von shadcn/ui, aber sie kommen aus einem npm-Paket statt aus kopierten Dateien in jedem Repository. Importiere @bonyad/ui/button statt @/components/ui/button, dann kommen Korrekturen mit dem nächsten Versionsupdate. Bonyad bringt außerdem fertige Datumsauswahlen sowie Zahlen- und Betragsfelder mit.',
      },
      {
        question: 'Ist Ravand ein geschlossenes CRUD-Framework?',
        answer:
          'Nein. @bonyad/ravand richtet TanStack Router, Query, Table und Form ein und überlässt dir deren eigene APIs. Auf jeder Seite kannst du auch reinen TanStack- oder shadcn/ui-Code verwenden.',
      },
      {
        question:
          'Unterstützt es Sprachen wie Persisch und Arabisch, die von rechts nach links laufen?',
        answer:
          'Ja. Die Komponenten funktionieren in RTL und LTR, und Sprache und Richtung werden getrennt eingestellt. Englische und persische Texte sind enthalten, für jede andere Sprache übergibst du eigene. Für Persisch gibt es zusätzlich den Dschalali-Kalender, persische Ziffern und Zahlen in Worten.',
      },
      {
        question: 'Welche KI-Assistenten funktionieren mit Bonyad?',
        answer:
          'Jeder Assistent, der MCP unterstützt, zum Beispiel Claude Code, Cursor und Codex. @bonyad/ui-mcp vermittelt ihm die Komponenten, @bonyad/ravand-mcp ergänzt Panel-Rezepte und Strukturprüfungen. Die Dokumentation gibt es für Sprachmodelle auch als Markdown, beginnend bei /llms.txt.',
      },
      {
        question: 'Was brauche ich dafür, und was kostet es?',
        answer:
          'Du brauchst React 19 und Tailwind CSS v4. @bonyad/ui läuft mit Vite und dem Next.js App Router, @bonyad/ravand baut auf TanStack Router auf. Alle vier Pakete sind unter der MIT-Lizenz kostenlos.',
      },
    ],
  },
  benchmark: {
    badge: 'Bonyad-Benchmark',
    sampleTitle: 'Beispieldaten',
    sampleBody:
      'Diese Zahlen sind erfunden und dienen nur dem Entwurf der Seite. Sobald die Läufe fertig sind, stehen hier die gemessenen.',
    headline: {
      ahead: {
        main: 'Günstige KI-Modelle',
        accent: 'schaffen mehr mit Bonyad.',
      },
      looks: {
        main: 'Derselbe Prompt,',
        accent: 'mit Bonyad das schönere Panel.',
      },
      neutral: {
        main: 'Ein Prompt für alle.',
        accent: 'Der Browser entscheidet.',
      },
    },
    subtitle:
      'Wir haben {models} dieselben kurzen Prompts gegeben, auf Bonyad und auf {rivals}. Danach hat ein echter Browser jedes Panel benutzt.',
    seeResults: 'Ergebnisse ansehen',
    seeMethod: 'So haben wir gemessen',
    tilesNote:
      'Aus {runs} Läufen auf Bonyad: die Aufgaben Kunden und Bestellungen, alle Modelle. Die persische Aufgabe hat einen eigenen Abschnitt.',
    metrics: {
      finished: {
        label: 'Fertige Läufe',
        hint: 'Läufe, in denen mit höchstens {max} Prompts jede Prüfung bestanden wurde.',
        best: 'Am meisten fertig',
      },
      firstScore: {
        label: 'Ergebnis nach Prompt 1',
        hint: 'Durchschnittlicher Anteil der Prüfungen, die schon nach dem ersten Prompt bestanden waren.',
        best: 'Bester Start',
      },
      prompts: {
        label: 'Nötige Prompts',
        hint: 'Durchschnittliche Zahl der Prompts. Ein Lauf, der nie fertig wurde, zählt als {max}.',
        best: 'Wenigste Prompts',
      },
      seconds: {
        label: 'Zeit pro Bereich',
        hint: 'Median der Arbeitszeit des Agenten, mit allen Prompts des Laufs.',
        best: 'Am schnellsten',
      },
      costUsd: {
        label: 'Kosten pro Bereich',
        hint: 'Median der Kosten eines Laufs zum Listenpreis, mit allen Prompts.',
        best: 'Am günstigsten',
      },
      lines: {
        label: 'Codezeilen',
        hint: 'Median der Zeilen, die ein Lauf hinzufügt und die du prüfen und pflegen musst.',
        best: 'Wenigste Zeilen',
      },
      bestLooking: {
        label: 'Favorit der Jury',
        hint: 'Anteil der Blindstimmen, die das Design dieses Panels auf Platz eins setzten.',
        best: 'Favorit',
      },
      barriers: {
        label: 'Fehler bei der Barrierefreiheit',
        hint: 'Durchschnittliche Zahl der Elemente pro Ansicht, die WCAG A oder AA verfehlen, gezählt von axe.',
        best: 'Wenigste Fehler',
      },
      fitsPhone: {
        label: 'Passt aufs Handy',
        hint: 'Anteil der Panels, deren Liste sich am Handy ohne seitliches Scrollen lesen lässt.',
        best: 'Passt am besten',
      },
    },
    longerIsBetter: 'Länger ist besser.',
    shorterIsBetter: 'Kürzer ist besser.',
    tied: 'Geteilter Bestwert',
    noPrice: 'Kein Preis',
    noRuns: 'Keine Läufe',
    ofRuns: '{finished} von {runs} Läufen',
    versus: {
      pointsAhead: '{gap} Punkte vor {rival}',
      pointsBehind: '{gap} Punkte hinter {rival}',
      less: '{gap} weniger als {rival}',
      more: '{gap} mehr als {rival}',
      level: 'Gleichauf mit {rival}',
    },
    tasks: { customers: 'Kunden', orders: 'Bestellungen', persian: 'Persisch' },
    taskText: {
      common: {
        build: 'Die App lässt sich fehlerfrei bauen',
        types: 'Der Code enthält keine Typfehler',
      },
      customers: {
        prompt:
          'Ergänze einen eigenen Menüpunkt für Kunden. Die API steht in API.md. Ermögliche Suche, Statusfilter, Sortierung nach Namen, Blättern sowie das Anlegen, Bearbeiten und Löschen von Kunden. Ein geteilter Link soll dieselbe Ansicht zeigen. Frage vor dem Löschen nach und zeige Serverfehler im Formular.',
        checks: {
          list: 'Das Kundenmenü öffnet die Liste mit Namen und Status',
          search: 'Die Suche zeigt nur passende Kunden',
          filter: 'Der Filter „Gesperrt“ zeigt nur gesperrte Kunden',
          sort: 'Die Liste lässt sich nach Namen sortieren',
          pages: 'Die nächste Seite zeigt andere Kunden',
          link: 'Der Suchlink zeigt in einem anderen Browser dieselben Kunden',
          create: 'Neue Kunden werden gespeichert',
          required:
            'Ein leeres Formular wird nicht gespeichert und zeigt fehlende Angaben an',
          'server-error':
            'Bei doppelter E-Mail erscheint die Servermeldung im Formular',
          edit: 'Die Bearbeitung lädt aktuelle Daten und speichert Änderungen',
          delete:
            'Erst nach Bestätigung wird der Kunde gelöscht und aus der Liste entfernt',
        },
      },
      orders: {
        prompt:
          'Ergänze einen Menüpunkt für Bestellungen. Die API steht in API.md. Zeige Nummer, Kunde, Gesamtbetrag und Status. Mehrere Bestellungen sollen gemeinsam als versandt markiert werden können. Zeige die Positionen auf einer eigenen Bestellseite mit Statusänderung. Frage nur bei Stornierung nach einem Grund.',
        checks: {
          list: 'Das Menü öffnet die Liste mit Nummer, Kunde und Status',
          money: 'Beträge erscheinen in Dollar, etwa $1,539.50',
          pages: 'Die nächste Seite zeigt andere Bestellungen',
          open: 'Die Detailseite zeigt Nummer und Positionen',
          link: 'Der Link öffnet dieselbe Bestellung in einem anderen Browser',
          status: 'Statusänderungen werden auf der Detailseite gespeichert',
          'reason-shown': 'Nur bei Stornierung wird ein Grund verlangt',
          'reason-required':
            'Ohne Grund wird die Stornierung mit einem Hinweis abgelehnt',
          'reason-saved': 'Stornierung und Grund werden gespeichert',
          bulk: 'Nur die zwei ausgewählten Bestellungen erscheinen als versandt',
        },
      },
      persian: {
        prompt:
          'Stelle das gesamte Panel auf Persisch mit Leserichtung von rechts nach links um. Ergänze ein Kundenmenü. Die API steht in API.md. Zeige Namen, Status, Guthaben in Toman und das Beitrittsdatum im Dschalali-Kalender mit persischen Ziffern. Ermögliche Suche und Seitennavigation. Das Formular für neue Kunden braucht Name, E-Mail, Guthaben und einen Dschalali-Kalender für den Beitritt.',
        checks: {
          direction:
            'Die Seite ist auf Persisch und läuft von rechts nach links',
          list: 'Das Kundenmenü zeigt die Namen',
          dates:
            'Beitrittsdaten nutzen den Dschalali-Kalender und persische Ziffern',
          money: 'Guthaben nutzt persische Ziffern und Tausendertrennzeichen',
          texts: 'Liste, Menü und Formular enthalten keine englischen Texte',
          search: 'Die Namenssuche zeigt nur Treffer',
          pages: 'Die nächste Seite zeigt andere Kunden',
          calendar: 'Das Datum ist im Dschalali-Kalender wählbar',
          create:
            'Der neue Kunde wird mit richtigem Guthaben und Datum gespeichert',
        },
      },
    },
    prompt: {
      title: 'Das ist der ganze Prompt',
      subtitle:
        'So würdest du es einer Kollegin schreiben. Er nennt keine Bibliothek und keine Komponente. Die API steht in einer Datei daneben, für alle dieselbe.',
      choose: 'Aufgabe wählen',
      words: '{count} Wörter',
      copy: 'Prompt kopieren',
      checksTitle: 'Danach prüfte ein Browser {count} Dinge',
      checksNote:
        'Jede Prüfung klickt, tippt und liest im fertigen Panel wie ein Mensch und schaut dann, was beim Server angekommen ist.',
    },
    looks: {
      title: 'Derselbe Prompt im direkten Vergleich',
      titleAhead: 'Derselbe Prompt sieht mit Bonyad besser aus',
      subtitle:
        'Echte Bilder von dem, was {model} gebaut hat, das günstigste Modell im Test. Sie stammen aus dem ersten Lauf, in dem sich alle vier Panels öffnen ließen, niemand hat die schönsten ausgesucht.',
      against: 'Bonyad im Vergleich mit',
      drag: 'Ziehe die Trennlinie, um die Panels zu vergleichen',
      view: 'Ansicht wählen',
      views: { list: 'Liste', second: 'Formular oder Details', phone: 'Handy' },
      missing: 'Dieses Panel hatte keine solche Ansicht.',
      note: '{votes} Stimmen von {judges}. Sie verglichen je Aufgabe und Modell die vier Panels eines Laufs, ohne Namen und in zufälliger Reihenfolge. Das Banner im Refine-Starter, das um einen GitHub-Stern bittet, haben wir ausgeblendet.',
    },
    compare: {
      title: 'Alle nebeneinander',
      subtitle:
        'Wähle Messwert und Modell für den Vergleich der Aufgaben Kunden und Bestellungen.',
      metric: 'Messwert',
      model: 'Modell',
      allModels: 'Alle Modelle',
    },
    persian: {
      kicker: 'Persisch und RTL',
      title: 'Unser Heimspiel',
      body: 'Das Panel soll ganz persisch und von rechts nach links sein, mit Jalali-Datum, persischen Ziffern und Beträgen in Toman. Bonyad wurde dafür gebaut und startet hier mit Vorsprung. Deshalb steckt diese Aufgabe in keiner der Zahlen oben.',
      note: 'Alle Modelle, nur die persische Aufgabe.',
    },
    method: {
      title: 'So haben wir gemessen',
      subtitle:
        '{runs} Läufe, Stand {date}. Niemand hat für die Wertung Code gelesen: Ein Panel funktioniert im Browser oder eben nicht.',
      items: [
        {
          title: 'Gleicher Prompt, gleiche Modelle',
          body: 'Jeder Stack bekommt denselben Text, dieselbe API und dieselben Modelle. Das Format der API ist bei niemandem Standard, auch nicht bei uns.',
        },
        {
          title: 'Offizieller Start für alle',
          body: 'Jeder Stack beginnt mit seinem offiziellen Starter und der Hilfe für KI-Agenten, die seine Doku empfiehlt. Bonyad kommt von npm, wie bei dir.',
        },
        {
          title: 'Bewertet durch Benutzung',
          body: 'Playwright öffnet das Panel in einem echten Browser und sucht nach Rollen, Beschriftungen und Text. Seite oder Dialog, Menü oder Tab: Jede vernünftige Lösung zählt.',
        },
        {
          title: 'Höchstens {max} Prompts',
          body: 'Schlägt etwas fehl, bekommt der Agent eine Nachricht, die die Fehler in einfachen Worten nennt. Nach {max} Prompts endet der Lauf, wie er ist.',
        },
        {
          title: 'Jeder Lauf zählt',
          body: 'Gescheiterte und langsame Läufe bleiben drin. Weggelassen haben wir nur Läufe, die hängen blieben oder die der KI-Anbieter abgebrochen hat, und eine Gruppe, für alle Stacks, die andere Arbeit auf unserem Rechner gebremst hatte.',
        },
        {
          title: 'Nur die Zeit des Agenten',
          body: 'Installation, Build und Prüfung zählen nicht zur Zeit. Die Kosten sind Listenpreise des Anbieters, Lockfiles und generierte Dateien zählen nicht als Zeilen.',
        },
      ],
      versions: 'Getestete Versionen',
      authors:
        'Diesen Benchmark haben die Autoren von Bonyad durchgeführt, also verlass dich nicht nur auf uns. Prompts, Prüfungen und Ablauf sind Open Source: Lies sie, führ sie aus und sag uns, was wir falsch gemacht haben.',
      source: 'Quellcode des Benchmarks',
    },
    teaser: {
      neutral:
        '{runs} Läufe mit denselben Prompts auf Bonyad und auf {rivals}.',
      link: 'Zum Benchmark',
    },
  },
  cta: {
    title: 'Baue dein erstes Panel',
    subtitle:
      'Installiere @bonyad/ui und @bonyad/ravand samt Peer-Paketen und folge dann dem Setup-Guide für Routen und dein erstes Formular.',
    primary: 'Anleitung lesen',
    secondary: 'Auf npm ansehen',
    cardTitle: 'Panel-Pakete installieren',
    packageManager: 'Paketmanager',
    copyInstall: 'Installationsbefehl kopieren',
    mcpHint:
      'Du arbeitest mit einem KI-Assistenten? Füge auch @bonyad/ui-mcp und @bonyad/ravand-mcp zu dessen MCP-Konfiguration hinzu.',
    mcpLink: 'MCP-Setup ansehen',
    footnote:
      'Für Projekte mit React 19 und Tailwind CSS v4. Nur eine Website ohne Panel? Starte mit @bonyad/ui.',
  },
  footer: {
    license: 'MIT-Lizenz',
    builtWith: 'Erstellt mit @bonyad/ui',
  },
}

export default de
