import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { LandingCopy } from '../types'

const frUiStrings: UiStrings = {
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
  Previous: 'Précédent',
  'Previous slide': 'Diapositive précédente',
  'Search for a command to run...': 'Rechercher une commande...',
  Sidebar: 'Barre latérale',
  'Toggle Sidebar': 'Afficher ou masquer la barre latérale',
  'Bottom navigation': 'Navigation inférieure',
  'Choose file': 'Choisir un fichier',
  'Choose the month': 'Choisir le mois',
  'Choose the year': 'Choisir l’année',
  Clear: 'Effacer',
  Decrease: 'Diminuer',
  'Drop a file here': 'Déposez un fichier ici',
  'Go to next month': 'Aller au mois suivant',
  'Go to previous month': 'Aller au mois précédent',
  Increase: 'Augmenter',
  'Or choose one with the button below':
    'Ou choisissez-en un avec le bouton ci-dessous',
  'Pick a date': 'Choisir une date',
  'Pick a date range': 'Choisir une période',
  Remove: 'Retirer',
  Options: 'Options',
  'Search options': 'Rechercher une option',
  Selected: 'Sélectionné',
  'Show options': 'Afficher les options',
  'Show password': 'Afficher le mot de passe',
  Today: 'Aujourd’hui',
}

const fr: LandingCopy = {
  meta: {
    title: 'Bonyad · Panneaux d’admin React pour toute langue, RTL ou LTR',
    description:
      'Construisez des panneaux d’administration React dans n’importe quelle langue, RTL ou LTR, avec langue et direction séparées. Design system partagé, routage TanStack, droits, tableaux, formulaires et contrôles automatiques.',
    sketchTitle: 'Sketch · Prototypez des panneaux d’admin par chat',
    sketchDescription:
      'Sketch est un outil de prototypage par chat basé sur Bonyad. Décrivez une page simplement ; un agent construit un vrai panneau Ravand avec des données fictives à côté du chat.',
  },
  brand: 'Bonyad',
  uiStrings: frUiStrings,
  nav: {
    mainLabel: 'Navigation principale',
    showcase: 'Démo',
    workflow: 'Fonctions',
    agents: 'Agents IA',
    packages: 'Paquets',
    sketch: 'Sketch',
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
        what: 'Composants shadcn/ui sur Base UI, jetons de thème et champs adaptés à toute langue, RTL ou LTR.',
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
