import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const frUiStrings: UiStrings = {
  breadcrumb: 'Fil d’Ariane',
  Close: 'Fermer',
  'Command Palette': 'Palette de commandes',
  'Displays the mobile sidebar.': 'Affiche la barre latérale mobile.',
  'Go to next page': 'Aller à la page suivante',
  'Go to previous page': 'Aller à la page précédente',
  Loading: 'Chargement',
  More: 'Plus',
  'More pages': 'Plus de pages',
  Next: 'Suivant',
  'Next slide': 'Diapositive suivante',
  pagination: 'Pagination',
  Previous: 'Précédent',
  'Previous slide': 'Diapositive précédente',
  'Search for a command to run...': 'Rechercher une commande...',
  Sidebar: 'Barre latérale',
  'Toggle Sidebar': 'Afficher ou masquer la barre latérale',
  Alpha: 'Opacité',
  'Bottom edge': 'Bord inférieur',
  'Bottom left corner': 'Coin inférieur gauche',
  'Bottom navigation': 'Navigation inférieure',
  'Bottom right corner': 'Coin inférieur droit',
  Brightness: 'Luminosité',
  'Caps Lock is on': 'Verr. Maj est activé',
  'Choose file': 'Choisir un fichier',
  'Choose the month': 'Choisir le mois',
  'Choose the year': 'Choisir l’année',
  carousel: 'carrousel',
  Clear: 'Effacer',
  Collapsed: 'Réduit',
  "Couldn't load. Try again.": 'Échec du chargement. Réessayez.',
  Decrease: 'Diminuer',
  'Drop a file here': 'Déposez un fichier ici',
  Expanded: 'Développé',
  'Color code': 'Code couleur',
  'Crop area': 'Zone de recadrage',
  Empty: 'Vide',
  'Enter a whole date': 'Saisissez la date complète',
  'Enter a whole time': 'Saisissez l’heure complète',
  Flip: 'Retourner',
  'Go to next month': 'Aller au mois suivant',
  'Go to previous month': 'Aller au mois précédent',
  Hue: 'Teinte',
  Increase: 'Augmenter',
  'Left edge': 'Bord gauche',
  'Or choose one with the button below':
    'Ou choisissez-en un avec le bouton ci-dessous',
  'Pick a color from the screen': 'Prélever une couleur à l’écran',
  'Pick a date': 'Choisir une date',
  'Pick a date range': 'Choisir une période',
  Presets: 'Couleurs prédéfinies',
  Remove: 'Retirer',
  Resize: 'Redimensionner',
  Options: 'Options',
  'Right edge': 'Bord droit',
  Rotate: 'Pivoter',
  Saturation: 'Saturation',
  'Search options': 'Rechercher une option',
  Selected: 'Sélectionné',
  slide: 'diapositive',
  'Show options': 'Afficher les options',
  'Show password': 'Afficher le mot de passe',
  'Starts at {start}, lasts {duration}': 'Commence à {start}, dure {duration}',
  Today: 'Aujourd’hui',
  Finish: 'Terminer',
  Skip: 'Passer',
  '{value} of {max}': '{value} sur {max}',
  '{value} of {max} stars': '{value} sur {max} étoiles',
  'Already in the list': 'Déjà dans la liste',
  Invalid: 'Non valide',
  'No results': 'Aucun résultat',
  'No room for more': 'Plus de place',
  Notifications: 'Notifications',
  of: 'sur',
  'Press Enter to add it': 'Appuyez sur Entrée pour l’ajouter',
  Removed: 'Supprimé',
  Results: 'Résultats',
  'This date is not available': 'Cette date n’est pas disponible',
  'This time is not available': 'Cette heure n’est pas disponible',
  'Top edge': 'Bord supérieur',
  'Top left corner': 'Coin supérieur gauche',
  'Top right corner': 'Coin supérieur droit',
  Zoom: 'Zoom',
}

const fr: LandingCopy = {
  meta: {
    title: 'Bonyad · Panneaux d’admin React pour toute langue, RTL ou LTR',
    description:
      'Construisez des panneaux d’administration React dans n’importe quelle langue, RTL ou LTR, avec langue et direction séparées. Design system partagé, routage TanStack, droits, tableaux, formulaires et contrôles automatiques.',
    sketchTitle: 'Sketch · Prototypez des panneaux d’admin par chat',
    sketchDescription:
      'Sketch est un outil de prototypage par chat basé sur Bonyad. Décrivez une page simplement ; un agent construit un vrai panneau Ravand avec des données fictives à côté du chat.',
    benchmarkTitle:
      'Benchmark · Créer des panneaux d’admin avec l’IA sur Bonyad',
    benchmarkDescription:
      'Comparez les interfaces générées par IA avec Bonyad, react-admin, Refine et shadcn/ui sur mobile et dans le navigateur.',
  },
  brand: 'Bonyad',
  uiStrings: frUiStrings,
  starPrompt: {
    title: 'Bonyad vous plaît ?',
    action: 'Mettre une étoile sur GitHub',
    later: 'Plus tard',
  },
  nav: {
    mainLabel: 'Navigation principale',
    showcase: 'Démo',
    workflow: 'Fonctions',
    agents: 'Agents IA',
    packages: 'Paquets',
    sketch: 'Sketch',
    benchmark: 'Benchmark',
    docs: 'Docs',
    quickstart: 'Installer',
    github: 'GitHub',
    getStarted: 'Démarrer',
    languageLabel: 'Changer de langue',
    lightMode: 'Passer en mode clair',
    darkMode: 'Passer en mode sombre',
  },
  common: {
    copied: 'Copié',
    copyManual: 'Sélectionnez et copiez manuellement',
    pauseAnimation: 'Mettre l’animation en pause',
    playAnimation: 'Relancer l’animation',
    pauseWaves: 'Mettre les vagues en pause',
    resumeWaves: 'Relancer les vagues',
  },
  hero: {
    badge: 'Open source pour React',
    titleMain: 'Une base commune pour',
    titleAccent: 'chaque panneau d’admin.',
    subtitle:
      'Routage, permissions, formulaires et tableaux prêts dès le départ. Fonctionne dans toute langue, RTL ou LTR, avec langue et direction configurées séparément. Textes anglais et persan intégrés, plus des contrôles automatiques pour vos équipes et agents IA.',
    demoCta: 'Ouvrir le panneau de démo',
    secondaryCta: 'Voir les garde-fous IA',
    preview: 'Aperçu en direct',
    example: 'Exemple',
    code: 'Code',
    order: 'Formulaire',
    design: 'Design system',
    mcp: 'Garde-fous IA',
    copyCode: 'Copier le code',
    stats: {
      components: 'Composants UI',
      fields: 'Champs TanStack Form',
      recipes: 'Recettes de panneau',
      servers: 'Serveurs MCP',
    },
    playgroundControls: {
      language: 'Langue de l’aperçu',
      direction: 'Direction de l’aperçu',
    },
  },
  playground: {
    orderForm: {
      title: 'Nouvelle commande',
      saved: 'Enregistré',
      draft: 'Brouillon',
      customerLabel: 'Client',
      customerDefault: 'Sara Mohammadi',
      totalLabel: 'Montant total',
      deliveryLabel: 'Date de livraison',
      expressLabel: 'Livraison express',
      submit: 'Créer la commande',
    },
    design: {
      title: 'Un bouton pour tout le panneau',
      add: 'Ajouter',
      remove: 'Retirer',
      qty: 'Qté',
      size: 'Taille',
    },
    mcp: {
      title: 'Exemple de revue de code IA',
      uiNote:
        'Un agent a importé un bouton local. Le contrôle UI le renvoie vers le design system partagé.',
      ravandNote:
        'Un agent a placé un appel API dans la page liste. Ravand le signale et indique où placer les requêtes.',
      connect: 'Connecter votre agent',
    },
  },
  agents: {
    kicker: 'Agents IA & CLI',
    title: 'Votre équipe et les agents IA suivent les mêmes règles',
    p1: 'Votre équipe a créé Commandes. Un agent doit maintenant construire Clients. Via MCP, il retrouve les mêmes composants, lit leurs props et suit de vrais exemples du panneau de démo.',
    p2BeforeRavand:
      'Une commande CLI de @bonyad/ravand-mcp génère 18 fichiers pour chaque module. Avant de fusionner, lancez ',
    p2Between: ' pour repérer les fichiers ou appels API mal placés, et ',
    p2AfterUi: ' pour détecter les copies locales de composants partagés.',
    mcpPointer:
      'Pour un panneau, ajoutez @bonyad/ui-mcp et @bonyad/ravand-mcp dans la configuration MCP de votre assistant. Votre application fonctionne sans eux.',
    connect: 'Connecter votre agent',
    prototype: 'Prototyper avec Sketch',
    moduleStructure: 'Structure du module',
    copyScaffold: 'Copier la commande',
    footnote:
      'Extrait des fichiers générés. Installez @bonyad/ravand-mcp en dépendance de développement pour la CLI.',
  },
  workflow: {
    title: 'Les briques de tout panneau d’admin',
    subtitle:
      'Ravand relie TanStack Router, Query, Table et Form. Vous gardez vos API habituelles sans refaire le câblage sur chaque écran.',
    viewImplementation: 'Voir l’implémentation',
    steps: [
      {
        num: '01',
        title: 'Partagez la vue exacte',
        description:
          'Filtres, recherche, tri et pagination suivent l’URL. Filtrez les commandes pour voir le lien se mettre à jour.',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'Gardez le formatage hors de votre API',
        description:
          'Les champs suivent la locale : calendrier jalali et chiffres persans en fa-IR, calendrier grégorien et séparateurs locaux ailleurs. Votre API reçoit toujours un nombre et une date ISO.',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'Réutilisez un formulaire en modale',
        description:
          'Un seul formulaire sert à la fois en page complète et en édition rapide. Modifiez une règle de validation une fois, elle s’applique partout.',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'Définissez l’accès sur la route',
        description:
          'Déclarez une permission une fois. Le menu masque les pages restreintes et la garde bloque les liens directs. Essayez de changer de rôle.',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'Rechercher des commandes',
      searchPlaceholder: 'Rechercher une commande…',
      statuses: {
        all: 'Toutes',
        paid: 'Payée',
        pending: 'En attente',
        cancelled: 'Annulée',
      },
      columns: {
        id: 'ID',
        customer: 'Client',
        total: 'Total',
        status: 'Statut',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: 'Aucune commande correspondante',
    },
    inputs: {
      title: 'Champs adaptés à la locale',
      subtitle: 'Dates et montants prêts pour votre API',
      dateLabel: 'Date de livraison',
      amountLabel: 'Montant facturé',
    },
    sharedForm: {
      title: 'Modifier la commande',
      subtitle: 'Ouvrez ce formulaire dans une boîte de dialogue.',
      quickEdit: 'Édition rapide',
      dialogTitle: 'Modification rapide',
      dialogDescription:
        'Enregistrez pour mettre à jour la commande sur la page.',
      orderTitleLabel: 'Libellé',
      orderTitleDefault: 'Forfait équipe annuel',
      amountLabel: 'Montant',
      saved: 'Enregistré',
      saveChanges: 'Enregistrer',
    },
    permissions: {
      userRole: 'Rôle utilisateur',
      viewer: 'Lecteur',
      admin: 'Admin',
      menu: 'Menu',
      orders: 'Commandes',
      customers: 'Clients',
      reports: 'Rapports',
      available: 'Page Rapports accessible',
      denied: 'Accès aux rapports refusé',
    },
  },
  stack: {
    title: 'Quels paquets installer ?',
    subtitle:
      'Deux paquets vont dans votre application, deux sont des outils pour votre assistant IA et la CLI. @bonyad/ravand complète @bonyad/ui pour bâtir un panneau d’admin.',
    rolloutLink: 'Déployer Bonyad dans plusieurs équipes',
    versionNote:
      'Les quatre paquets partagent le même numéro de version ; gardez-les alignés.',
    chooserLabel: 'Choisissez ce que vous construisez',
    paths: {
      app: {
        label: 'Un site ou une app',
        summary:
          'Utilisez @bonyad/ui pour les composants et le thème, plus @bonyad/ui-mcp si vous codez avec un assistant IA.',
        appNote:
          'Dépendances d’exécution pour toute application React 19 + Tailwind CSS v4.',
        mcpNote:
          'Ajoutez @bonyad/ui-mcp dans la config MCP de votre assistant pour qu’il connaisse les composants et lance ui_doctor.',
      },
      panel: {
        label: 'Un panneau d’admin',
        summary:
          'Ajoutez @bonyad/ravand au-dessus de @bonyad/ui, et configurez les deux serveurs MCP pour votre assistant IA.',
        appNote: '@bonyad/ravand requiert @bonyad/ui et ses pairs TanStack.',
        cliLabel:
          'Dépendance dev optionnelle pour la CLI ravand (ravand add, ravand check) :',
        mcpNote:
          'Un panneau utilise ui et ravand : votre assistant a besoin des deux serveurs. @bonyad/ravand-mcp ne contient pas les composants UI.',
      },
    },
    groups: {
      inApp: 'Dans votre application',
      forAssistant: 'Pour votre assistant IA',
      claudeCode: 'Claude Code',
      otherAssistants: 'Autres assistants (Cursor, Codex, .mcp.json)',
      mcpDisclaimer:
        'Installer un paquet MCP seul ne fait rien tant qu’il n’est pas ajouté à la configuration MCP de l’assistant. Votre application tourne sans eux — ajoutez-les si vous codez avec un assistant IA.',
    },
    pairsTitle: 'Comment les quatre paquets s’associent',
    pairs: {
      ui: 'Composants et thème',
      panel: 'Couche panneau d’admin',
    },
    whenLabel: 'Quand',
    goesWithLabel: 'Va avec',
    copyAppCommand: 'Copier la commande d’installation',
    copyCliCommand: 'Copier la commande CLI',
    copyClaudeCommand: 'Copier la commande Claude Code',
    copyMcpJson: 'Copier le JSON mcpServers',
    packages: {
      '@bonyad/ui': {
        role: 'Dépendance app',
        what: 'Composants shadcn/ui sur UI SDK, jetons de thème et champs adaptés à toute langue, RTL ou LTR.',
        when: 'Toujours — commencez ici.',
        goesWith: 'Ajoutez @bonyad/ui-mcp si vous utilisez un assistant IA.',
      },
      '@bonyad/ui-mcp': {
        role: 'Assistant IA · MCP',
        what: 'Apprend @bonyad/ui à votre assistant (composants, props, exemples) et lance ui_doctor.',
        when: 'Quand vous codez avec un assistant IA (jamais importé par l’app).',
        goesWith:
          'À côté de @bonyad/ui ; pour un panneau, ajoutez aussi @bonyad/ravand-mcp.',
      },
      '@bonyad/ravand': {
        role: 'Dépendance app',
        what: 'Complète @bonyad/ui pour les panneaux : routes, tableaux liés à l’URL, formulaires, mises en page et modales sur TanStack.',
        when: 'Quand vous construisez un panneau d’admin.',
        goesWith: 'Requiert @bonyad/ui.',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP & CLI',
        what: 'Fournit à votre assistant les recettes testées de @bonyad/ravand et inclut la CLI ravand (ravand add, ravand check).',
        when: 'Avec @bonyad/ravand — en MCP pour l’IA, ou en devDependency pour la CLI sans IA.',
        goesWith: 'À côté de @bonyad/ravand et @bonyad/ui-mcp.',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'Prototypez des panneaux par chat',
    subtitle:
      'Décrivez un écran en langage simple, regardez un vrai panneau Ravand se construire en direct, cliquez sur un élément pour commenter et lancez-le en local avec votre clé IA.',
    seeSketch: 'Découvrir Sketch',
    runLocally: 'Lancer en local',
    terminalTitle: 'Lancer Sketch sur votre machine',
    copyLabel: 'Copier les commandes Sketch',
    steps: [
      'Clonez le dépôt et compilez les paquets du workspace.',
      'Copiez le fichier d’environnement et renseignez votre clé API dans apps/sketch/.env.local.',
      'Démarrez Sketch avec pnpm --filter @bonyad/sketch dev.',
      'Ouvrez http://localhost:6010 dans votre navigateur.',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'Décrivez un écran.',
    titleAccent: 'Obtenez un panneau réel.',
    subtitle:
      'Sketch est un outil de prototypage par chat construit sur Bonyad. Décrivez une page simplement ; un agent bâtit un vrai panneau Ravand avec données fictives, avec l’aperçu en direct juste à côté.',
    open: 'Ouvrir Sketch',
    runLocally: 'Lancer Sketch',
    guide: 'Lire le guide',
    stepsTitle: 'D’une phrase à un écran validé',
    steps: [
      {
        title: 'Décrire',
        body: 'Expliquez le rôle de la page, joignez un fichier Swagger, un tableur ou une capture d’écran.',
      },
      {
        title: 'Construire',
        body: 'L’agent lit les recettes et composants Bonyad via MCP et écrit un vrai module Ravand.',
      },
      {
        title: 'Affiner',
        body: 'Pointez un élément, commentez, éditez le texte sur place et revenez sur les versions précédentes.',
      },
      {
        title: 'Valider',
        body: 'La validation génère un résumé clair de ce qui a été décidé, prêt pour l’équipe.',
      },
    ],
    featuresTitle: 'Construit sur la même base que votre panneau',
    features: [
      {
        title: 'De vrais panneaux Ravand',
        body: 'Chaque démo est une app TanStack Router avec menus, permissions, listes et formulaires : le code que votre équipe livre.',
      },
      {
        title: 'Vérifié à chaque écriture',
        body: 'Imports, icônes, jetons de thème, classes logiques, configuration de locale et ravand check tournent avant chaque aperçu.',
      },
      {
        title: 'Votre propre clé IA',
        body: 'Connectez tout point de terminaison compatible Anthropic. La clé reste dans votre navigateur ; le serveur ne la stocke jamais.',
      },
      {
        title: 'Clair, sombre et mobile',
        body: 'L’aperçu inclut la palette de commandes, le changement de thème et la barre mobile d’un vrai panneau Bonyad.',
      },
    ],
    runTitle: 'Lancez-le chez vous',
    runSubtitle:
      'Sketch nécessite Node et Chromium. Clonez le dépôt, indiquez votre point de terminaison dans .env.local ou dans l’app, puis lancez-le.',
    credit: 'Basé sur Sketch par Vigen & Mahdi (47vigen.com)',
    demo: {
      caption:
        'Démonstration animée de Sketch : un prompt demande une liste de commandes, l’agent construit un panneau Ravand avec barre latérale, barre d’outils et tableau, un clic sur le bouton Créer ajoute un commentaire pour le passer en primaire et le renommer Nouvelle commande, l’agent met à jour le bouton et l’écran est validé.',
      appName: 'Sketch',
      threadTitle: 'Panneau Commandes',
      route: '/orders',
      stages: ['Prompt', 'Build', 'Commentaire', 'Validé'],
      prompt:
        'Une liste de commandes avec recherche, filtre de statut et bouton créer',
      composerPlaceholder: 'Décrivez une page ou demandez une modification…',
      waitingTitle: 'Aperçu en direct',
      waitingBody: 'Votre panneau Ravand apparaîtra ici',
      buildSteps: [
        'Lecture des recettes Bonyad',
        'Écriture du module Commandes',
        'Vérification de l’aperçu',
      ],
      buildDone: 'Le panneau Commandes est prêt.',
      selectHint: 'Cliquez sur un élément pour commenter',
      selectActive: '1 élément sélectionné',
      pinChip: '#1 · Bouton Créer',
      comment: 'Passe ce bouton en primaire et appelle-le Nouvelle commande',
      fixStep: 'Mise à jour du bouton',
      fixDone: 'Style et libellé du bouton mis à jour.',
      approved: 'Validé',
      approvedNote: 'Résumé enregistré pour l’équipe',
      panel: {
        brand: 'Bonyad',
        nav: ['Tableau', 'Commandes', 'Clients'],
        heading: 'Commandes',
        search: 'Rechercher…',
        filter: 'Statut : Tous',
        ctaBefore: 'Créer',
        ctaAfter: 'Nouvelle commande',
        columns: ['Commande', 'Client', 'Statut'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: 'Payée',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: 'En attente',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: 'Annulée',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  faq: {
    title: 'Questions fréquentes',
    items: [
      {
        question: 'Qu’est-ce que Bonyad ?',
        answer:
          'Bonyad est une base open source, sous licence MIT, pour les applications React et les panneaux d’administration. @bonyad/ui réunit dans un paquet les composants shadcn/ui sur UI SDK, avec un thème et des champs adaptés à la langue. @bonyad/ravand ajoute la couche panneau sur TanStack : routes, permissions, tableaux, formulaires, mises en page et boîtes de dialogue.',
      },
      {
        question:
          'Quelle différence avec la copie de shadcn/ui dans mon projet ?',
        answer:
          'Les noms, les props et le balisage des composants sont ceux de shadcn/ui, mais ils viennent d’un seul paquet npm et non de fichiers copiés dans chaque dépôt. Importez @bonyad/ui/button au lieu de @/components/ui/button, et les correctifs arrivent avec une mise à jour de version. Bonyad ajoute aussi des sélecteurs de date et des champs de nombre et de montant prêts à l’emploi.',
      },
      {
        question: 'Ravand est-il un framework CRUD fermé ?',
        answer:
          'Non. @bonyad/ravand configure TanStack Router, Query, Table et Form et vous laisse leurs propres API. Vous pouvez écrire du code TanStack ou shadcn/ui ordinaire sur n’importe quelle page.',
      },
      {
        question:
          'Prend-il en charge les langues de droite à gauche comme le persan et l’arabe ?',
        answer:
          'Oui. Les composants fonctionnent en RTL et en LTR, et la langue et la direction se règlent séparément. Les textes anglais et persans sont intégrés ; pour toute autre langue, vous fournissez les vôtres. Le persan dispose aussi du calendrier jalali, des chiffres persans et des nombres en toutes lettres.',
      },
      {
        question: 'Quels assistants IA fonctionnent avec Bonyad ?',
        answer:
          'Tout assistant compatible MCP, dont Claude Code, Cursor et Codex. @bonyad/ui-mcp lui apprend les composants, et @bonyad/ravand-mcp ajoute des recettes de panneaux et des contrôles de structure. La documentation est aussi publiée en Markdown pour les modèles de langage, à partir de /llms.txt.',
      },
      {
        question: 'De quoi ai-je besoin et combien ça coûte ?',
        answer:
          'Il vous faut React 19 et Tailwind CSS v4. @bonyad/ui fonctionne avec Vite et l’App Router de Next.js ; @bonyad/ravand repose sur TanStack Router. Les quatre paquets sont gratuits, sous licence MIT.',
      },
    ],
  },
  benchmark: {
    badge: 'Benchmark Bonyad',
    sampleTitle: 'Données fictives',
    sampleBody:
      'Ces chiffres sont inventés pour concevoir la page. Les vraies mesures les remplaceront à la fin des essais.',
    headline: {
      ahead: {
        main: 'Les modèles pas chers',
        accent: 'vont plus loin avec Bonyad.',
      },
      looks: {
        main: 'Le même prompt,',
        accent: 'un plus beau panneau avec Bonyad.',
      },
      neutral: {
        main: 'Le même prompt pour tous.',
        accent: 'Le navigateur tranche.',
      },
    },
    subtitle:
      'Nous avons donné à {models} les mêmes prompts courts, sur Bonyad et sur {rivals}. Puis un vrai navigateur a utilisé chaque panneau.',
    seeResults: 'Voir les résultats',
    seeMethod: 'Notre méthode',
    tilesNote:
      'Sur {runs} essais avec Bonyad : les tâches Clients et Commandes, tous modèles confondus. La tâche en persan a sa propre section.',
    metrics: {
      finished: {
        label: 'Essais réussis',
        hint: 'Essais où tous les contrôles passent en {max} prompts au plus.',
        best: 'Le plus de réussites',
      },
      firstScore: {
        label: 'Score au premier prompt',
        hint: 'Part moyenne des contrôles réussis après le seul premier prompt.',
        best: 'Meilleur départ',
      },
      prompts: {
        label: 'Prompts nécessaires',
        hint: 'Nombre moyen de prompts. Un essai jamais abouti compte pour {max}.',
        best: 'Le moins de prompts',
      },
      seconds: {
        label: 'Temps par section',
        hint: 'Temps de travail médian de l’agent, tous prompts compris.',
        best: 'Le plus rapide',
      },
      costUsd: {
        label: 'Coût par section',
        hint: 'Coût médian d’un essai au tarif public, tous prompts compris.',
        best: 'Le moins cher',
      },
      lines: {
        label: 'Lignes de code',
        hint: 'Nombre médian de lignes ajoutées, à relire et à maintenir.',
        best: 'Le moins de lignes',
      },
      bestLooking: {
        label: 'Favori du jury',
        hint: 'Part des votes à l’aveugle qui ont classé le design de ce panneau premier.',
        best: 'Favori',
      },
      barriers: {
        label: 'Erreurs d’accessibilité',
        hint: 'Nombre moyen d’éléments par écran qui échouent aux critères WCAG A ou AA, comptés par axe.',
        best: 'Le moins d’erreurs',
      },
      fitsPhone: {
        label: 'Tient sur un téléphone',
        hint: 'Part des panneaux dont la liste se lit sur un téléphone sans défilement latéral.',
        best: 'Le mieux adapté',
      },
    },
    longerIsBetter: 'Plus c’est long, mieux c’est.',
    shorterIsBetter: 'Plus c’est court, mieux c’est.',
    tied: 'Premier ex æquo',
    noPrice: 'Sans prix',
    noRuns: 'Aucun essai',
    ofRuns: '{finished} essais sur {runs}',
    versus: {
      pointsAhead: '{gap} points devant {rival}',
      pointsBehind: '{gap} points derrière {rival}',
      less: '{gap} de moins que {rival}',
      more: '{gap} de plus que {rival}',
      level: 'À égalité avec {rival}',
    },
    tasks: { customers: 'Clients', orders: 'Commandes', persian: 'Persan' },
    taskText: {
      common: {
        build: 'La compilation réussit',
        types: 'Le code ne contient aucune erreur de type',
      },
      customers: {
        prompt:
          'Ajoute une rubrique Clients avec sa propre entrée de menu. L’API est décrite dans API.md. Permets de rechercher, filtrer par statut, trier par nom, changer de page, ajouter, modifier et supprimer des clients. Un lien partagé doit afficher la même vue à un collègue. Demande confirmation avant la suppression et affiche les erreurs du serveur dans le formulaire.',
        checks: {
          list: 'Le menu Clients ouvre la liste des noms et statuts',
          search: 'La recherche ne montre que les clients correspondants',
          filter: 'Le filtre « Bloqué » ne montre que les clients bloqués',
          sort: 'La liste se trie par nom',
          pages: 'La page suivante affiche d’autres clients',
          link: 'Le lien de recherche affiche les mêmes clients dans un autre navigateur',
          create: 'Le nouveau client est enregistré',
          required:
            'Le formulaire vide indique les champs manquants sans enregistrer',
          'server-error':
            'Le message du serveur pour un e-mail déjà utilisé apparaît dans le formulaire',
          edit: 'La modification charge les données actuelles et enregistre les changements',
          delete:
            'Le client disparaît de la liste uniquement après confirmation de la suppression',
        },
      },
      orders: {
        prompt:
          'Ajoute une rubrique Commandes au menu. L’API est décrite dans API.md. Affiche le numéro, le client, le total et le statut. Permets de marquer plusieurs commandes comme expédiées en une fois. Chaque commande a une page avec ses articles et son statut modifiable. Ne demande un motif qu’en cas d’annulation.',
        checks: {
          list: 'Le menu Commandes affiche les numéros, clients et statuts',
          money: 'Les totaux sont en dollars, par exemple $1,539.50',
          pages: 'La page suivante affiche d’autres commandes',
          open: 'La fiche affiche le numéro et les articles',
          link: 'Le lien ouvre la même commande dans un autre navigateur',
          status: 'Le nouveau statut est enregistré depuis la fiche',
          'reason-shown': 'Seule l’annulation demande un motif',
          'reason-required':
            'Sans motif, un message indique que l’annulation est refusée',
          'reason-saved': 'L’annulation et son motif sont enregistrés',
          bulk: 'Seules les deux commandes choisies apparaissent comme expédiées',
        },
      },
      persian: {
        prompt:
          'Passe tout le panneau en persan, de droite à gauche. Ajoute une entrée Clients au menu. L’API est décrite dans API.md. Affiche le nom, le statut, le crédit en tomans et la date d’inscription du calendrier jalali en chiffres persans. Ajoute recherche et pagination. Le formulaire de création comprend nom, e-mail, crédit et calendrier jalali pour la date d’inscription.',
        checks: {
          direction: 'La page est en persan et se lit de droite à gauche',
          list: 'Le menu Clients affiche les noms',
          dates: 'Les dates suivent le calendrier jalali en chiffres persans',
          money:
            'Le crédit utilise les chiffres persans et des séparateurs de milliers',
          texts:
            'La liste, le menu et le formulaire ne contiennent aucun texte anglais',
          search: 'La recherche par nom ne montre que les résultats pertinents',
          pages: 'La page suivante affiche d’autres clients',
          calendar: 'La date se choisit dans un calendrier jalali',
          create:
            'Le nouveau client est enregistré avec le crédit et la date choisis',
        },
      },
    },
    prompt: {
      title: 'Voici le prompt, en entier',
      subtitle:
        'C’est ce que vous écririez à un collègue. Il ne cite ni bibliothèque ni composant ; l’API est décrite dans un fichier à côté, le même pour tous.',
      choose: 'Choisir une tâche',
      words: '{count} mots',
      copy: 'Copier le prompt',
      checksTitle: 'Puis un navigateur a vérifié {count} points',
      checksNote:
        'Chaque contrôle clique, saisit et lit comme une personne, puis regarde ce qui est arrivé au serveur.',
    },
    looks: {
      title: 'Le même prompt, côte à côte',
      titleAhead: 'Le même prompt est plus beau avec Bonyad',
      subtitle:
        'De vraies captures de ce qu’a construit {model}, le modèle le moins cher du test. Elles viennent du premier essai où les quatre panneaux se sont ouverts : personne n’a choisi les plus belles.',
      against: 'Comparer Bonyad à',
      drag: 'Faites glisser la ligne pour comparer les interfaces',
      view: 'Choisir un écran',
      views: {
        list: 'Liste',
        second: 'Formulaire ou détail',
        phone: 'Téléphone',
      },
      missing: 'Ce panneau n’avait pas cet écran.',
      note: '{votes} votes de {judges}. Ils ont comparé les quatre panneaux d’un essai pour chaque tâche et chaque modèle, sans les noms et dans un ordre aléatoire. Nous avons aussi masqué la bannière du modèle Refine qui demande une étoile GitHub.',
    },
    compare: {
      title: 'Tous côte à côte',
      subtitle:
        'Choisissez une mesure et un modèle pour comparer les tâches Clients et Commandes.',
      metric: 'Mesure',
      model: 'Modèle',
      allModels: 'Tous les modèles',
    },
    persian: {
      kicker: 'Persan et RTL',
      title: 'Ici, on joue à domicile',
      body: 'Le panneau doit passer entièrement en persan, de droite à gauche, avec dates jalali, chiffres persans et montants en tomans. Bonyad a été pensé pour cela et part avec une avance. C’est pourquoi cette tâche ne compte dans aucun chiffre ci-dessus.',
      note: 'Tous les modèles, tâche en persan uniquement.',
    },
    method: {
      title: 'Notre méthode',
      subtitle:
        '{runs} essais, au {date}. Personne n’a lu le code pour noter : un panneau marche dans le navigateur, ou il ne marche pas.',
      items: [
        {
          title: 'Même prompt, mêmes modèles',
          body: 'Chaque solution reçoit le même texte, la même API et les mêmes modèles. Le format de l’API n’est celui de personne par défaut, pas même le nôtre.',
        },
        {
          title: 'Un départ officiel pour chacun',
          body: 'Chaque solution part de son modèle de projet officiel, avec l’aide pour agents IA que sa documentation recommande. Bonyad vient de npm, comme chez vous.',
        },
        {
          title: 'Jugé à l’usage',
          body: 'Playwright ouvre le panneau dans un vrai navigateur et cherche des rôles, des libellés et du texte. Page ou boîte de dialogue, menu ou onglet : tout choix raisonnable passe.',
        },
        {
          title: '{max} prompts au plus',
          body: 'En cas d’échec, l’agent reçoit un message qui liste les contrôles ratés en mots simples. Après {max} prompts, l’essai s’arrête en l’état.',
        },
        {
          title: 'Tous les essais comptent',
          body: 'Les essais ratés ou lents restent dans les résultats. Nous n’avons écarté que ceux qui sont restés bloqués ou que le fournisseur d’IA a coupés, et un lot, pour toutes les solutions, qu’un autre travail sur notre ordinateur avait ralenti.',
        },
        {
          title: 'Le temps de l’agent, rien d’autre',
          body: 'L’installation, le build et les contrôles ne sont pas comptés. Le coût suit le tarif public, et les lignes excluent les fichiers de verrouillage et générés.',
        },
      ],
      versions: 'Versions testées',
      authors:
        'Ce benchmark a été réalisé par les auteurs de Bonyad : ne nous croyez pas sur parole. Les prompts, les contrôles et le lanceur sont open source. Lisez-les, lancez-les et dites-nous où nous nous trompons.',
      source: 'Code source du benchmark',
    },
    teaser: {
      neutral:
        '{runs} essais avec les mêmes prompts, sur Bonyad et sur {rivals}.',
      link: 'Voir le benchmark',
    },
  },
  cta: {
    title: 'Construisez votre premier panneau',
    subtitle:
      'Installez @bonyad/ui et @bonyad/ravand avec leurs dépendances paires, puis suivez le guide pour brancher vos routes et créer un formulaire.',
    primary: 'Lire le guide',
    secondary: 'Voir sur npm',
    cardTitle: 'Installer les paquets du panneau',
    packageManager: 'Gestionnaire de paquets',
    copyInstall: 'Copier la commande d’installation',
    mcpHint:
      'Vous codez avec un assistant IA ? Ajoutez aussi @bonyad/ui-mcp et @bonyad/ravand-mcp à sa configuration MCP.',
    mcpLink: 'Configuration MCP',
    footnote:
      'Pour React 19 et Tailwind CSS v4. Un site sans panneau d’admin ? Commencez par @bonyad/ui seul.',
  },
  footer: {
    license: 'Licence MIT',
    builtWith: 'Construit avec @bonyad/ui',
  },
}

export default fr
