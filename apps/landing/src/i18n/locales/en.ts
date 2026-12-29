import type { LandingCopy } from '../types'

const en: LandingCopy = {
  meta: {
    title: 'Bonyad · Open-source React admin panel builder',
    description:
      'Prototype an admin panel with AI in Sketch, then build with React forms, tables, and permissions. Choose the language and layout direction independently.',
    sketchTitle: 'Sketch · Prototype admin panels by chat',
    sketchDescription:
      'Sketch is a chat-driven prototyping tool built on Bonyad. Describe a page in plain language; an agent builds a real Ravand panel with mock data beside the chat.',
    benchmarkTitle: 'Benchmark · Building admin panels with AI on Bonyad',
    benchmarkDescription:
      'Compare AI-generated admin panels built with Bonyad, react-admin, Refine and shadcn/ui. Explore mobile layouts, design votes and browser tests.',
  },
  brand: 'Bonyad',
  starPrompt: {
    title: 'Enjoying Bonyad?',
    action: 'Star on GitHub',
    later: 'Maybe later',
  },
  nav: {
    mainLabel: 'Main navigation',
    showcase: 'Live demo',
    workflow: 'Panel features',
    agents: 'AI agents',
    packages: 'Packages',
    sketch: 'Sketch',
    benchmark: 'Benchmark',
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
        what: 'shadcn/ui components on UI SDK, theme tokens, and locale-aware inputs for any language, RTL or LTR.',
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
  faq: {
    title: 'Common questions',
    items: [
      {
        question: 'What is Bonyad?',
        answer:
          'Bonyad is an open-source, MIT-licensed foundation for React apps and admin panels. @bonyad/ui packages the shadcn/ui components on UI SDK with a theme and locale-aware inputs. @bonyad/ravand adds the panel layer on TanStack: routes, permissions, tables, forms, layouts, and dialogs.',
      },
      {
        question: 'How is it different from copying shadcn/ui into my project?',
        answer:
          'The component names, props, and markup are shadcn/ui’s, but they come from one npm package instead of files copied into each repository. Import @bonyad/ui/button instead of @/components/ui/button, and fixes arrive as a version update. Bonyad also adds ready-made date pickers and number and money inputs.',
      },
      {
        question: 'Is Ravand a closed CRUD framework?',
        answer:
          'No. @bonyad/ravand sets up TanStack Router, Query, Table, and Form and leaves their own APIs in your hands. You can use plain TanStack or shadcn/ui code on any page.',
      },
      {
        question:
          'Does it support right-to-left languages such as Persian and Arabic?',
        answer:
          'Yes. The components work in RTL and LTR, and language and direction are set separately. English and Persian texts are built in; for any other language you pass your own. Persian also gets the Jalali calendar, Persian digits, and numbers in words.',
      },
      {
        question: 'Which AI assistants work with Bonyad?',
        answer:
          'Any assistant that supports MCP, including Claude Code, Cursor, and Codex. @bonyad/ui-mcp teaches it the components, and @bonyad/ravand-mcp adds panel recipes and structure checks. The documentation is also published as Markdown for language models, starting at /llms.txt.',
      },
      {
        question: 'What do I need to use it, and what does it cost?',
        answer:
          'You need React 19 and Tailwind CSS v4. @bonyad/ui works with Vite and the Next.js App Router; @bonyad/ravand is built on TanStack Router. All four packages are free under the MIT license.',
      },
    ],
  },
  benchmark: {
    badge: 'Bonyad benchmark',
    sampleTitle: 'Sample data',
    sampleBody:
      'These numbers are made up to design the page. The measured ones replace them when the runs are done.',
    headline: {
      ahead: { main: 'Cheap AI models', accent: 'finish more on Bonyad.' },
      looks: {
        main: 'The same prompt,',
        accent: 'a better-looking panel on Bonyad.',
      },
      neutral: {
        main: 'One prompt for all.',
        accent: 'A browser keeps the score.',
      },
    },
    subtitle:
      'We gave {models} the same short prompts on Bonyad and on {rivals}. Then a real browser used every panel they built.',
    seeResults: 'See the results',
    seeMethod: 'How we measured',
    tilesNote:
      'From {runs} runs on Bonyad: the Customers and Orders tasks, every model. The Persian task has its own section.',
    metrics: {
      finished: {
        label: 'Finished runs',
        hint: 'Runs where every check passed within {max} prompts.',
        best: 'Most finished',
      },
      firstScore: {
        label: 'First prompt score',
        hint: 'Average share of checks that passed after the first prompt alone.',
        best: 'Best first try',
      },
      prompts: {
        label: 'Prompts needed',
        hint: 'Average number of prompts. A run that never finished counts as {max}.',
        best: 'Fewest prompts',
      },
      seconds: {
        label: 'Time per section',
        hint: 'Median time the agent worked, with every prompt of the run.',
        best: 'Fastest',
      },
      costUsd: {
        label: 'Cost per section',
        hint: 'Median list price of a run, with every prompt.',
        best: 'Cheapest',
      },
      lines: {
        label: 'Lines of code',
        hint: 'Median number of lines a run added, for you to review and keep.',
        best: 'Fewest lines',
      },
      bestLooking: {
        label: 'Judges’ favourite',
        hint: 'Share of the blind votes that put this panel first for its design.',
        best: 'Favourite',
      },
      barriers: {
        label: 'Accessibility errors',
        hint: 'Average number of elements per screen that fail WCAG A or AA, counted by axe.',
        best: 'Fewest errors',
      },
      fitsPhone: {
        label: 'Fits a phone',
        hint: 'Panels whose list can be read on a phone with nothing to push sideways.',
        best: 'Fits best',
      },
    },
    longerIsBetter: 'Longer is better.',
    shorterIsBetter: 'Shorter is better.',
    tied: 'Tied for best',
    noPrice: 'No price',
    noRuns: 'No runs',
    ofRuns: '{finished} of {runs} runs',
    versus: {
      pointsAhead: '{gap} points ahead of {rival}',
      pointsBehind: '{gap} points behind {rival}',
      less: '{gap} less than {rival}',
      more: '{gap} more than {rival}',
      level: 'Level with {rival}',
    },
    tasks: { customers: 'Customers', orders: 'Orders', persian: 'Persian' },
    taskText: {
      common: {
        build: 'The app builds without errors',
        types: 'The code has no type errors',
      },
      persian: {
        prompt:
          'Make the entire panel Persian and right-to-left. Add a Customers section with its own menu entry. The API is described in API.md. Show names, status, credit in tomans and Jalali membership dates using Persian digits. Support search and pagination. The new customer form should accept a name, email, credit and membership date selected from a Jalali calendar.',
        checks: {
          direction: 'The page is in Persian and reads right to left',
          list: 'The Customers menu opens a list showing customer names',
          dates: 'Membership dates use the Jalali calendar and Persian digits',
          money: 'Credit uses Persian digits and thousands separators',
          texts: 'The list, menu and form contain no English text',
          search: 'Searching by name shows only matching customers',
          pages: 'The next page shows other customers',
          calendar:
            'The form provides a Jalali calendar for the membership date',
          create: 'The new customer is saved with the correct credit and date',
        },
      },
    },
    prompt: {
      title: 'This is the whole prompt',
      subtitle:
        'It’s what you would type to a colleague. It names no library and no component; the API is described in a file beside it, the same file for every stack.',
      choose: 'Choose a task',
      words: '{count} words',
      copy: 'Copy the prompt',
      checksTitle: 'Then a browser checked {count} things',
      checksNote:
        'Each check clicks, types and reads the finished panel like a person would, then looks at what reached the server.',
    },
    looks: {
      title: 'The same prompt, side by side',
      titleAhead: 'The same prompt looks better on Bonyad',
      subtitle:
        'Real pictures of what {model} built, the cheapest model we tested. They are from its first run where all four panels opened, so nobody picked the pretty ones.',
      against: 'Compare Bonyad with',
      drag: 'Drag the divider to compare the panels',
      view: 'Choose a screen',
      views: { list: 'List', second: 'Form or details', phone: 'Phone' },
      missing: 'This panel had no such screen to photograph.',
      note: '{votes} votes by {judges}. They compared the four panels of one run for each task and model, with the names removed and the order shuffled. We also hid the banner in Refine’s starter that asks for a GitHub star.',
    },
    compare: {
      title: 'Side by side',
      subtitle:
        'Choose a metric and a model to compare the Customers and Orders tasks.',
      metric: 'Measure',
      model: 'Model',
      allModels: 'All models',
    },
    persian: {
      kicker: 'Persian and RTL',
      title: 'Our home ground',
      body: 'Turn the panel Persian and right to left, with Jalali dates, Persian digits and amounts in toman. Bonyad was made with this in mind, so it has a head start here. That’s why this task is kept out of every number above.',
      note: 'All models, the Persian task only.',
    },
    method: {
      title: 'How we measured',
      subtitle:
        '{runs} runs, finished on {date}. Nobody read the code to give a score: a panel works in the browser, or it doesn’t.',
      items: [
        {
          title: 'Same prompt, same models',
          body: 'Every stack gets the same text, the same API and the same models. The API’s format is nobody’s default, ours included.',
        },
        {
          title: 'An official start for each',
          body: 'Each stack begins from its own official starter, with the help for AI agents its docs recommend. Bonyad comes from npm, like it would for you.',
        },
        {
          title: 'Judged by use',
          body: 'Playwright opens the panel in a real browser and looks for roles, labels and text. A page or a dialog, a menu or a tab: any sensible design passes.',
        },
        {
          title: 'Up to {max} prompts',
          body: 'When something fails, the agent gets one message listing the failed checks in plain words. After {max} prompts the run ends as it is.',
        },
        {
          title: 'Every run counts',
          body: 'Failed and slow runs stay in. We left out only runs that hung or that the AI provider cut off, and one batch, for every stack, that other work on our computer had slowed down.',
        },
        {
          title: 'Only the agent’s time',
          body: 'Time leaves out installing, building and checking. Cost is the provider’s list price. Lines leave out lock files and generated files.',
        },
      ],
      versions: 'Versions we tested',
      authors:
        'Bonyad’s authors ran this benchmark, so don’t take our word for it. The prompts, the checks and the runner are open source: read them, run them, and tell us what we got wrong.',
      source: 'See the benchmark’s source',
    },
    teaser: {
      neutral: '{runs} runs with the same prompts on Bonyad and on {rivals}.',
      link: 'See the benchmark',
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
