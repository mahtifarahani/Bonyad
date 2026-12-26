// Every article is a file in the repository, imported as-is, so the wiki can't drift from it.
import accessibility from '../../../../docs/accessibility.md?raw'
import aiGuidelines from '../../../../docs/ai-guidelines.md?raw'
import architecture from '../../../../docs/architecture.md?raw'
import componentGuidelines from '../../../../docs/component-guidelines.md?raw'
import pageIdeas from '../../../../docs/page-ideas.md?raw'
import ravandGuidelines from '../../../../docs/ravand-guidelines.md?raw'
import storybookGuidelines from '../../../../docs/storybook-guidelines.md?raw'
import stylingGuidelines from '../../../../docs/styling-guidelines.md?raw'
import testing from '../../../../docs/testing.md?raw'
import migrating from '../../../../docs/migrating-to-2.md?raw'
import versioning from '../../../../docs/versioning.md?raw'
import agentReadme from '../../../../packages/agent/README.md?raw'
import evalsReadme from '../../../../tooling/evals/README.md?raw'
import ravandMcpReadme from '../../../../packages/ravand-mcp/README.md?raw'
import ravandReadme from '../../../../packages/ravand/README.md?raw'
import uiMcpReadme from '../../../../packages/ui-mcp/README.md?raw'
import uiReadme from '../../../../packages/ui/README.md?raw'

export interface WikiArticle {
  slug: string
  title: string
  description: string
  group: 'Packages' | 'Guidelines'
  /** The file it comes from, for "edit this page". */
  path: string
  content: string
}

export const wikiArticles: WikiArticle[] = [
  {
    slug: 'ui',
    title: 'Using @bonyad/ui',
    description:
      'Install, the one stylesheet, imports, the theme, LocaleProvider, and Bonyad additions.',
    group: 'Packages',
    path: 'packages/ui/README.md',
    content: uiReadme,
  },
  {
    slug: 'ravand',
    title: 'Using @bonyad/ravand',
    description: 'Setup, forms, lists with URL state, layouts and dialogs.',
    group: 'Packages',
    path: 'packages/ravand/README.md',
    content: ravandReadme,
  },
  {
    slug: 'agent',
    title: 'Using @bonyad/agent',
    description:
      'Real UI inside the chat of the AI assistant you already have: sources, the view, styles.',
    group: 'Packages',
    path: 'packages/agent/README.md',
    content: agentReadme,
  },
  {
    slug: 'ui-mcp',
    title: '@bonyad/ui-mcp',
    description:
      'The ui MCP server: find and look up components, check an app setup.',
    group: 'Packages',
    path: 'packages/ui-mcp/README.md',
    content: uiMcpReadme,
  },
  {
    slug: 'ravand-mcp',
    title: '@bonyad/ravand-mcp',
    description:
      'The Ravand MCP server and CLI: recipes, API, scaffold, structure check.',
    group: 'Packages',
    path: 'packages/ravand-mcp/README.md',
    content: ravandMcpReadme,
  },
  {
    slug: 'architecture',
    title: 'Architecture',
    description:
      'Workspace layout, dependency direction, source vs build, releases.',
    group: 'Guidelines',
    path: 'docs/architecture.md',
    content: architecture,
  },
  {
    slug: 'versioning',
    title: 'Versioning and support',
    description:
      'What a version number promises, supported browsers and frameworks, channels.',
    group: 'Guidelines',
    path: 'docs/versioning.md',
    content: versioning,
  },
  {
    slug: 'migrating-to-2',
    title: 'Moving to version 2',
    description:
      'What changes in an app that comes from version 1, now that the components run on UI SDK.',
    group: 'Guidelines',
    path: 'docs/migrating-to-2.md',
    content: migrating,
  },
  {
    slug: 'component-guidelines',
    title: 'Component guidelines',
    description:
      'Raw shadcn vs Bonyad additions, the sync, patches, a definition of done.',
    group: 'Guidelines',
    path: 'docs/component-guidelines.md',
    content: componentGuidelines,
  },
  {
    slug: 'styling',
    title: 'Styling',
    description:
      'The theme file, tailwind-variants, logical RTL/LTR classes, locale formatting.',
    group: 'Guidelines',
    path: 'docs/styling-guidelines.md',
    content: stylingGuidelines,
  },
  {
    slug: 'ravand-guidelines',
    title: 'Ravand guidelines',
    description:
      'TanStack API with shadcn names, file rules, the app shape, escape hatches.',
    group: 'Guidelines',
    path: 'docs/ravand-guidelines.md',
    content: ravandGuidelines,
  },
  {
    slug: 'page-ideas',
    title: 'Page ideas',
    description:
      'How real admin panels lay out dashboards, reports, lists, details and queues.',
    group: 'Guidelines',
    path: 'docs/page-ideas.md',
    content: pageIdeas,
  },
  {
    slug: 'accessibility',
    title: 'Accessibility',
    description:
      'What checks it, the a11y baseline, and rules learned from real findings.',
    group: 'Guidelines',
    path: 'docs/accessibility.md',
    content: accessibility,
  },
  {
    slug: 'testing',
    title: 'Testing',
    description: 'Commands, layers, helpers, and what jsdom cannot test.',
    group: 'Guidelines',
    path: 'docs/testing.md',
    content: testing,
  },
  {
    slug: 'storybook',
    title: 'Storybook',
    description:
      'Generated vs hand-written stories, and the a11y, keyboard and visual tests.',
    group: 'Guidelines',
    path: 'docs/storybook-guidelines.md',
    content: storybookGuidelines,
  },
  {
    slug: 'ai-layer',
    title: 'AI layer',
    description:
      'Where agent knowledge comes from: llms.txt, skills, MCP servers, the check.',
    group: 'Guidelines',
    path: 'docs/ai-guidelines.md',
    content: aiGuidelines,
  },
  {
    slug: 'evals',
    title: 'Evals',
    description: 'Frozen agent tasks, the grader, and the recorded baselines.',
    group: 'Guidelines',
    path: 'tooling/evals/README.md',
    content: evalsReadme,
  },
]

export const getWikiArticle = (slug: string) =>
  wikiArticles.find((article) => article.slug === slug)
