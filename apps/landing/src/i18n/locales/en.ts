import type { LandingCopy } from '../types'

const en: LandingCopy = {
  meta: {
    title: 'Bonyad · React admin panels for any language, RTL or LTR',
    description:
      'Build React admin panels in any language, RTL or LTR, with language and direction set separately. Shared design system, TanStack routing, permissions, tables, forms, and AI checks.',
    sketchTitle: 'Sketch · Prototype admin panels by chat',
    sketchDescription:
      'Sketch is a chat-driven prototyping tool built on Bonyad. Describe a page in plain language; an agent builds a real Ravand panel with mock data beside the chat.',
  },
  brand: 'Bonyad',
  nav: {
    mainLabel: 'Main navigation',
    showcase: 'Live demo',
    workflow: 'Panel features',
    agents: 'AI agents',
    packages: 'Packages',
    sketch: 'Sketch',
    docs: 'Docs',
    quickstart: 'Install',
    github: 'GitHub',
    getStarted: 'Get started',
    languageLabel: 'Change language',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
  },
  common: {
    copied: 'Copied',
    copyManual: 'Select and copy manually',
    pauseAnimation: 'Pause animation',
    playAnimation: 'Play animation',
    pauseWaves: 'Pause waves',
    resumeWaves: 'Resume waves',
  },
  hero: {
    badge: 'Open source for React',
    titleMain: 'One foundation for',
    titleAccent: 'every admin panel.',
    subtitle:
      'Start with routing, permissions, forms, and tables in place. Works in any language, RTL or LTR, with language and direction set separately. Built-in English and Persian texts, plus automated checks for teams and AI agents.',
    demoCta: 'Open the demo panel',
    secondaryCta: 'Explore AI guardrails',
    preview: 'Live preview',
    example: 'Example',
    code: 'Code',
    order: 'Order form',
    design: 'Design system',
    mcp: 'AI guardrails',
    copyCode: 'Copy code',
    stats: {
      components: 'UI components',
      fields: 'TanStack Form fields',
      recipes: 'Working panel recipes',
      servers: 'MCP servers',
    },
    playgroundControls: {
      language: 'Preview language',
      direction: 'Preview direction',
    },
  },
  playground: {
    orderForm: {
      title: 'New order',
      saved: 'Saved',
      draft: 'Draft',
      customerLabel: 'Customer',
      customerDefault: 'Sara Mohammadi',
      totalLabel: 'Order total',
      deliveryLabel: 'Delivery date',
      expressLabel: 'Express shipping',
      submit: 'Create order',
    },
    design: {
      title: 'One button across the panel',
      add: 'Add',
      remove: 'Remove',
      qty: 'Qty',
      size: 'Size',
    },
    mcp: {
      title: 'Example code review',
      uiNote:
        'An agent imported a local button. The UI check points it back to the shared design system.',
      ravandNote:
        'An agent put an API call in the list page. Ravand flags it and shows where requests belong.',
      connect: 'Connect your agent',
    },
  },
  agents: {
    kicker: 'AI agents & CLI',
    title: 'Your team and AI agents follow the same rules',
    p1: 'Your team built Orders. Now an agent needs to build Customers. Through MCP, it can find the same components, read their props, and follow working examples from the demo panel.',
    p2BeforeRavand:
      'One CLI command from @bonyad/ravand-mcp generates 18 files for either feature. Before merge, run ',
    p2Between: ' to flag misplaced files and API calls. Use ',
    p2AfterUi: ' to catch local copies of shared components.',
    mcpPointer:
      'For a panel, add both @bonyad/ui-mcp and @bonyad/ravand-mcp to your AI assistant’s MCP config. Your app runs without them.',
    connect: 'Connect your agent',
    prototype: 'Prototype with Sketch',
    moduleStructure: 'Module structure',
    copyScaffold: 'Copy scaffold command',
    footnote:
      'Selected files from the generated module. Install @bonyad/ravand-mcp as a dev dependency to run the CLI.',
  },
  workflow: {
    title: 'The parts every panel needs',
    subtitle:
      'Ravand connects TanStack Router, Query, Table, and Form. You keep the APIs you know and skip the wiring on each new page.',
    viewImplementation: 'View the implementation',
    steps: [
      {
        num: '01',
        title: 'Share the exact view',
        description:
          'Filters, search, sort order, and pagination travel with the URL. Try filtering the orders to see how the link changes.',
        tag: '@bonyad/ravand/table',
      },
      {
        num: '02',
        title: 'Keep formatting out of your API',
        description:
          'Inputs follow the locale: Jalali dates and Persian digits in fa-IR, Gregorian dates and local separators elsewhere. Your API still receives a number and an ISO date.',
        tag: '@bonyad/ui',
      },
      {
        num: '03',
        title: 'Reuse a form in a dialog',
        description:
          'Use one form for full-page edits and quick updates. Change a validation rule once and it applies in both places.',
        tag: '@bonyad/ravand/form',
      },
      {
        num: '04',
        title: 'Set access on the route',
        description:
          'Declare a permission once. The sidebar hides restricted pages and the route guard blocks direct links. Try switching roles.',
        tag: '@bonyad/ravand/router',
      },
    ],
    orders: {
      searchLabel: 'Search orders',
      searchPlaceholder: 'Search orders...',
      statuses: {
        all: 'All',
        paid: 'Paid',
        pending: 'Pending',
        cancelled: 'Cancelled',
      },
      columns: {
        id: 'ID',
        customer: 'Customer',
        total: 'Total',
        status: 'Status',
      },
      customers: [
        'ParsTech Systems',
        'Negarestan Digital',
        'Ava Commerce',
        'Raha Studio',
      ],
      empty: 'No matching orders',
    },
    inputs: {
      title: 'Locale-aware inputs',
      subtitle: 'Dates and amounts ready for your API',
      dateLabel: 'Delivery date',
      amountLabel: 'Invoice amount',
    },
    sharedForm: {
      title: 'Edit order',
      subtitle: 'Open this form in a dialog.',
      quickEdit: 'Quick edit',
      dialogTitle: 'Quick edit order',
      dialogDescription: 'Save to update the order on the page.',
      orderTitleLabel: 'Order title',
      orderTitleDefault: 'Annual team plan',
      amountLabel: 'Amount',
      saved: 'Saved',
      saveChanges: 'Save changes',
    },
    permissions: {
      userRole: 'User role',
      viewer: 'Viewer',
      admin: 'Admin',
      menu: 'Menu',
      orders: 'Orders',
      customers: 'Customers',
      reports: 'Reports',
      available: 'Reports page available',
      denied: 'Access to reports denied',
    },
  },
  stack: {
    title: 'Which packages do I need?',
    subtitle:
      'Two packages go into your app, and two are tools for your AI assistant and CLI. @bonyad/ravand completes @bonyad/ui when you build an admin panel.',
    rolloutLink: 'Roll out Bonyad across teams',
    versionNote:
      'All four packages share one version number; keep them on the same one.',
    chooserLabel: 'Choose what you are building',
    paths: {
      app: {
        label: 'A site or app',
        summary:
          'Use @bonyad/ui for components and theme, plus @bonyad/ui-mcp if you code with an AI assistant.',
        appNote: 'Runtime dependencies for any React 19 + Tailwind CSS v4 app.',
        mcpNote:
          'Add @bonyad/ui-mcp to your assistant’s MCP config so it knows the components and runs ui_doctor.',
      },
      panel: {
        label: 'An admin panel',
        summary:
          'Add @bonyad/ravand on top of @bonyad/ui, and configure both MCP servers for your AI assistant.',
        appNote: '@bonyad/ravand requires @bonyad/ui and its TanStack peers.',
        cliLabel:
          'Optional dev dependency for the ravand CLI (ravand add, ravand check):',
        mcpNote:
          'A panel uses both ui and ravand, so your assistant needs both servers. @bonyad/ravand-mcp does not contain the UI components.',
      },
    },
    groups: {
      inApp: 'In your app',
      forAssistant: 'For your AI assistant',
      claudeCode: 'Claude Code',
      otherAssistants: 'Other assistants (Cursor, Codex, .mcp.json)',
      mcpDisclaimer:
        'Installing an MCP package does nothing until it is added to your assistant’s MCP config. Your app runs without them — add them too if you write code with an AI assistant.',
    },
    pairsTitle: 'How the four packages pair up',
    pairs: {
      ui: 'Components & theme',
      panel: 'Admin panel layer',
    },
    whenLabel: 'When',
    goesWithLabel: 'Goes with',
    copyAppCommand: 'Copy app install command',
    copyCliCommand: 'Copy CLI install command',
    copyClaudeCommand: 'Copy Claude Code MCP command',
    copyMcpJson: 'Copy mcpServers JSON',
    packages: {
      '@bonyad/ui': {
        role: 'App dependency',
        what: 'shadcn/ui components on Base UI, theme tokens, and locale-aware inputs for any language, RTL or LTR.',
        when: 'Always — start here.',
        goesWith: 'Add @bonyad/ui-mcp if you use an AI assistant.',
      },
      '@bonyad/ui-mcp': {
        role: 'AI assistant · MCP',
        what: 'Teaches your AI assistant @bonyad/ui components, props, and examples, and runs ui_doctor checks.',
        when: 'When you code with an AI assistant (never imported by your app).',
        goesWith:
          'Add beside @bonyad/ui; for panels add @bonyad/ravand-mcp too.',
      },
      '@bonyad/ravand': {
        role: 'App dependency',
        what: 'Completes @bonyad/ui for admin panels: routes, URL-driven tables, forms, layouts, and dialogs on TanStack.',
        when: 'When you build an admin panel.',
        goesWith: 'Needs @bonyad/ui.',
      },
      '@bonyad/ravand-mcp': {
        role: 'MCP & CLI',
        what: 'Teaches your AI assistant @bonyad/ravand with tested recipes, plus the ravand CLI (ravand add, ravand check).',
        when: 'With @bonyad/ravand — as MCP for AI, or dev dependency for the CLI without AI.',
        goesWith: 'Add beside @bonyad/ravand and @bonyad/ui-mcp.',
      },
    },
  },
  sketch: {
    kicker: 'Sketch',
    title: 'Prototype admin panels by chat',
    subtitle:
      'Describe a screen in plain language, watch a real Ravand panel build live, click any element to leave comments, and run it locally with your own AI key.',
    seeSketch: 'See Sketch',
    runLocally: 'Run it locally',
    terminalTitle: 'Run Sketch on your machine',
    copyLabel: 'Copy Sketch run commands',
    steps: [
      'Clone the repository and build the workspace packages.',
      'Copy the env file and set your API key in apps/sketch/.env.local.',
      'Start Sketch with pnpm --filter @bonyad/sketch dev.',
      'Open http://localhost:6010 in your browser.',
    ],
  },
  sketchPage: {
    badge: 'Sketch',
    titleMain: 'Describe a screen.',
    titleAccent: 'Get a working panel.',
    subtitle:
      'Sketch is a chat-driven prototyping tool built on Bonyad. Describe a page in plain language; an agent builds a real Ravand panel with mock data, and the live preview sits next to the chat.',
    open: 'Open Sketch',
    runLocally: 'Run Sketch',
    guide: 'Read the guide',
    stepsTitle: 'From a sentence to an approved screen',
    steps: [
      {
        title: 'Describe',
        body: 'Write what the page should do, attach a Swagger file, a sheet or a screenshot.',
      },
      {
        title: 'Build',
        body: 'The agent reads Bonyad’s recipes and components through MCP and writes a real Ravand module.',
      },
      {
        title: 'Refine',
        body: 'Point at any element, comment, edit text in place and step back through versions.',
      },
      {
        title: 'Approve',
        body: 'Approval writes a plain summary of what was agreed, ready for the team.',
      },
    ],
    featuresTitle: 'Built on the same foundation as your panel',
    features: [
      {
        title: 'Real Ravand panels',
        body: 'Every demo is a TanStack Router app with menus, permissions, lists and forms: the code your team ships.',
      },
      {
        title: 'Checked on every write',
        body: 'Imports, icons, theme tokens, logical classes, locale setup and ravand check run before the preview updates.',
      },
      {
        title: 'Your own AI key',
        body: 'Connect any Anthropic-compatible endpoint. The key stays in your browser; the server never stores it.',
      },
      {
        title: 'Light, dark and mobile',
        body: 'The preview has the command palette, theme toggle and the mobile bottom bar of a real Bonyad panel.',
      },
    ],
    runTitle: 'Run it yourself',
    runSubtitle:
      'Sketch needs Node and Chromium. Clone the repository, set your endpoint in .env.local or in the app, and start it.',
    credit: 'Based on Sketch by Vigen & Mahdi (47vigen.com)',
    demo: {
      caption:
        'Animated Sketch walkthrough: a prompt asks for an orders list, the agent builds a live Ravand panel with sidebar, toolbar and table, a click on the Create button opens a comment asking to make it primary and rename it New order, the agent updates the button in place, and the screen is marked Approved.',
      appName: 'Sketch',
      threadTitle: 'Orders panel',
      route: '/orders',
      stages: ['Prompt', 'Build', 'Comment', 'Approved'],
      prompt: 'An orders list with search, status filter and a create button',
      composerPlaceholder: 'Describe a page or ask for a change…',
      waitingTitle: 'Live preview',
      waitingBody: 'Your Ravand panel will appear here',
      buildSteps: [
        'Reading Bonyad recipes',
        'Writing Orders module',
        'Checking preview',
      ],
      buildDone: 'Orders panel is ready.',
      selectHint: 'Click any element to comment',
      selectActive: '1 element selected',
      pinChip: '#1 · Create button',
      comment: 'Make this button primary and call it New order',
      fixStep: 'Updating toolbar button',
      fixDone: 'Updated button style and label.',
      approved: 'Approved',
      approvedNote: 'Summary saved for the team',
      panel: {
        brand: 'Bonyad',
        nav: ['Dashboard', 'Orders', 'Customers'],
        heading: 'Orders',
        search: 'Search orders…',
        filter: 'Status: All',
        ctaBefore: 'Create',
        ctaAfter: 'New order',
        columns: ['Order', 'Customer', 'Status'],
        rows: [
          {
            id: '#1042',
            customer: 'Sara Rahimi',
            status: 'Paid',
            variant: 'default',
          },
          {
            id: '#1041',
            customer: 'Ali Moradi',
            status: 'Pending',
            variant: 'secondary',
          },
          {
            id: '#1040',
            customer: 'Neda Karimi',
            status: 'Cancelled',
            variant: 'destructive',
          },
        ],
      },
    },
  },
  cta: {
    title: 'Build your first panel',
    subtitle:
      'Install @bonyad/ui and @bonyad/ravand with their peer dependencies, then follow the setup guide to connect your routes and build an order form.',
    primary: 'Read the guide',
    secondary: 'View on npm',
    cardTitle: 'Install panel packages',
    packageManager: 'Package manager',
    copyInstall: 'Copy install command',
    mcpHint:
      'Coding with an AI assistant? Add @bonyad/ui-mcp and @bonyad/ravand-mcp to its MCP config too.',
    mcpLink: 'See MCP setup',
    footnote:
      'For React 19 and Tailwind CSS v4 projects. Building a site without a panel? Start with @bonyad/ui alone.',
  },
  footer: {
    license: 'MIT License',
    builtWith: 'Built with @bonyad/ui',
  },
}

export default en
