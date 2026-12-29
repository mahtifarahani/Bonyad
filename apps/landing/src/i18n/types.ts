import type { UiStrings } from '@bonyad/ui/lib/ui-strings'

import type { Metric, View } from '../content/benchmark'

export type PackageName =
  | '@bonyad/ui'
  | '@bonyad/ravand'
  | '@bonyad/ui-mcp'
  | '@bonyad/ravand-mcp'

export interface PackageCardCopy {
  role: string
  what: string
  when: string
  goesWith: string
}

export interface WorkflowStep {
  num: string
  title: string
  description: string
  tag: string
}

export interface SketchDemoRow {
  id: string
  customer: string
  status: string
  variant: 'default' | 'secondary' | 'destructive'
}

export interface SketchDemoCopy {
  caption: string
  appName: string
  threadTitle: string
  route: string
  stages: readonly [string, string, string, string]
  prompt: string
  composerPlaceholder: string
  waitingTitle: string
  waitingBody: string
  buildSteps: readonly [string, string, string]
  buildDone: string
  selectHint: string
  selectActive: string
  pinChip: string
  comment: string
  fixStep: string
  fixDone: string
  approved: string
  approvedNote: string
  panel: {
    brand: string
    nav: readonly [string, string, string]
    heading: string
    search: string
    filter: string
    ctaBefore: string
    ctaAfter: string
    columns: readonly [string, string, string]
    rows: readonly [SketchDemoRow, SketchDemoRow, SketchDemoRow]
  }
}

export interface LandingCopy {
  meta: {
    title: string
    description: string
    sketchTitle: string
    sketchDescription: string
    benchmarkTitle: string
    benchmarkDescription: string
  }
  brand: string
  starPrompt: { title: string; action: string; later: string }
  /** UI component strings for languages not built into @bonyad/ui (en and fa are built in). */
  uiStrings?: UiStrings
  nav: {
    mainLabel: string
    showcase: string
    workflow: string
    agents: string
    packages: string
    sketch: string
    benchmark: string
    docs: string
    quickstart: string
    github: string
    getStarted: string
    languageLabel: string
    lightMode: string
    darkMode: string
  }
  common: {
    copied: string
    copyManual: string
    pauseAnimation: string
    playAnimation: string
    pauseWaves: string
    resumeWaves: string
  }
  hero: {
    badge: string
    titleMain: string
    titleAccent: string
    subtitle: string
    demoCta: string
    secondaryCta: string
    preview: string
    example: string
    code: string
    order: string
    design: string
    mcp: string
    copyCode: string
    stats: {
      components: string
      fields: string
      recipes: string
      servers: string
    }
    playgroundControls: {
      language: string
      direction: string
    }
  }
  playground: {
    orderForm: {
      title: string
      saved: string
      draft: string
      customerLabel: string
      customerDefault: string
      totalLabel: string
      deliveryLabel: string
      expressLabel: string
      submit: string
    }
    design: {
      title: string
      add: string
      remove: string
      qty: string
      size: string
    }
    mcp: {
      title: string
      uiNote: string
      ravandNote: string
      connect: string
    }
  }
  agents: {
    kicker: string
    title: string
    p1: string
    p2BeforeRavand: string
    p2Between: string
    p2AfterUi: string
    mcpPointer: string
    connect: string
    prototype: string
    moduleStructure: string
    copyScaffold: string
    footnote: string
  }
  workflow: {
    title: string
    subtitle: string
    viewImplementation: string
    steps: readonly [WorkflowStep, WorkflowStep, WorkflowStep, WorkflowStep]
    orders: {
      searchLabel: string
      searchPlaceholder: string
      statuses: {
        all: string
        paid: string
        pending: string
        cancelled: string
      }
      columns: {
        id: string
        customer: string
        total: string
        status: string
      }
      customers: readonly [string, string, string, string]
      empty: string
    }
    inputs: {
      title: string
      subtitle: string
      dateLabel: string
      amountLabel: string
    }
    sharedForm: {
      title: string
      subtitle: string
      quickEdit: string
      dialogTitle: string
      dialogDescription: string
      orderTitleLabel: string
      orderTitleDefault: string
      amountLabel: string
      saved: string
      saveChanges: string
    }
    permissions: {
      userRole: string
      viewer: string
      admin: string
      menu: string
      orders: string
      customers: string
      reports: string
      available: string
      denied: string
    }
  }
  stack: {
    title: string
    subtitle: string
    rolloutLink: string
    versionNote: string
    chooserLabel: string
    paths: {
      app: {
        label: string
        summary: string
        appNote: string
        mcpNote: string
      }
      panel: {
        label: string
        summary: string
        appNote: string
        cliLabel: string
        mcpNote: string
      }
    }
    groups: {
      inApp: string
      forAssistant: string
      claudeCode: string
      otherAssistants: string
      mcpDisclaimer: string
    }
    pairsTitle: string
    pairs: {
      ui: string
      panel: string
    }
    whenLabel: string
    goesWithLabel: string
    copyAppCommand: string
    copyCliCommand: string
    copyClaudeCommand: string
    copyMcpJson: string
    packages: Record<PackageName, PackageCardCopy>
  }
  sketch: {
    kicker: string
    title: string
    subtitle: string
    seeSketch: string
    runLocally: string
    terminalTitle: string
    copyLabel: string
    steps: readonly [string, string, string, string]
  }
  sketchPage: {
    badge: string
    titleMain: string
    titleAccent: string
    subtitle: string
    open: string
    runLocally: string
    guide: string
    stepsTitle: string
    steps: readonly [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ]
    featuresTitle: string
    features: readonly [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ]
    runTitle: string
    runSubtitle: string
    credit: string
    demo: SketchDemoCopy
  }
  faq: {
    title: string
    items: readonly { question: string; answer: string }[]
  }
  /** `{name}` marks a value from the results, so no number or winner is written here. */
  benchmark: {
    badge: string
    sampleTitle: string
    sampleBody: string
    /** `ahead` shows only while Bonyad alone finishes the largest share of runs. */
    /** `ahead`: finishes the most runs; `looks`: first with the judges; else `neutral`. */
    headline: Record<
      'ahead' | 'looks' | 'neutral',
      { main: string; accent: string }
    >
    /** {models} {rivals} */
    subtitle: string
    seeResults: string
    seeMethod: string
    /** {runs} */
    tilesNote: string
    metrics: Record<
      Metric,
      {
        label: string
        /** {max}: the most prompts a run could take */
        hint: string
        /** The mark of the stack that is alone in front. */
        best: string
      }
    >
    longerIsBetter: string
    shorterIsBetter: string
    tied: string
    noPrice: string
    noRuns: string
    /** {finished} {runs} */
    ofRuns: string
    /** Bonyad against the best other stack: {gap} {rival} */
    versus: Record<
      'pointsAhead' | 'pointsBehind' | 'less' | 'more' | 'level',
      string
    >
    tasks: Record<'customers' | 'orders' | 'persian', string>
    /** Tasks already written in this language use the benchmark source. */
    taskText: {
      common: Record<string, string>
    } & Partial<
      Record<
        'customers' | 'orders' | 'persian',
        {
          prompt: string
          checks: Record<string, string>
        }
      >
    >
    prompt: {
      title: string
      subtitle: string
      choose: string
      /** {count} */
      words: string
      copy: string
      /** {count} */
      checksTitle: string
      checksNote: string
    }
    looks: {
      title: string
      /** When most judges put Bonyad first. */
      titleAhead: string
      /** {model}: whose panels the pictures show */
      subtitle: string
      view: string
      against: string
      drag: string
      views: Record<View, string>
      missing: string
      /** {votes}, {judges} */
      note: string
    }
    compare: {
      title: string
      subtitle: string
      metric: string
      model: string
      allModels: string
    }
    persian: { kicker: string; title: string; body: string; note: string }
    method: {
      title: string
      /** {runs} {date} */
      subtitle: string
      /** {max} in the fourth */
      items: readonly { title: string; body: string }[]
      versions: string
      authors: string
      source: string
    }
    teaser: {
      /** {runs} {rivals}; shows when Bonyad leads in fewer than two headline numbers. */
      neutral: string
      link: string
    }
  }
  cta: {
    title: string
    subtitle: string
    primary: string
    secondary: string
    cardTitle: string
    packageManager: string
    copyInstall: string
    mcpHint: string
    mcpLink: string
    footnote: string
  }
  footer: {
    license: string
    builtWith: string
  }
}
