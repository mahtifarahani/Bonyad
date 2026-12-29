import { Badge } from '@bonyad/ui/badge'
import { buttonVariants } from '@bonyad/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@bonyad/ui/card'
import {
  IconBook2,
  IconComponents,
  IconExternalLink,
  IconLayoutDashboard,
  IconPalette,
  IconRoute,
  IconSettings,
} from '@tabler/icons-react'
import { Link } from '@tanstack/react-router'

import { BonyadLogo } from '../components/BonyadLogo'
import { CodeBlock } from '../components/CodeBlock'
import { PageHeader } from '../components/PageHeader'
import { DEMO_URL, STORYBOOK_URL } from '../lib/links'

const packages = [
  {
    name: '@bonyad/ui',
    summary:
      'shadcn/ui on UI SDK, with tailwind-variants, a HeroUI-inspired theme, YekanBakh, and locale-aware inputs (date pickers, number and money inputs). Works in any language, RTL or LTR, with language and direction set separately.',
    install:
      'pnpm add @bonyad/ui @tabler/icons-react tailwind-variants\npnpm add -D tailwindcss @tailwindcss/vite\n# src/index.css\n@import "@bonyad/ui/styles.css";',
    docs: 'ui',
  },
  {
    name: '@bonyad/ravand',
    summary:
      'Admin panels on TanStack Router, Query, Table and Form: fields named after the ui inputs, lists whose filters, sort and paging live in the URL, layouts, tabs and dialogs.',
    install:
      'pnpm add @bonyad/ui @bonyad/ravand @tabler/icons-react tailwind-variants \\\n  @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form \\\n  @tanstack/react-hotkeys sonner zod\npnpm add -D @bonyad/ravand-mcp @tanstack/router-plugin tailwindcss @tailwindcss/vite\n# src/index.css\n@import "@bonyad/ui/styles.css";\n@import "@bonyad/ravand/styles.css";',
    docs: 'ravand',
  },
  {
    name: '@bonyad/ui-mcp',
    summary:
      'An MCP server for agents: find a component for a need, get its import, variants and example, and check an app’s setup.',
    install:
      '// .mcp.json\n{ "mcpServers": { "bonyad-ui": { "command": "pnpm", "args": ["dlx", "@bonyad/ui-mcp"] } } }',
    docs: 'ui-mcp',
  },
  {
    name: '@bonyad/ravand-mcp',
    summary:
      'An MCP server and the ravand CLI: the recipes as real files, every export with its TSDoc, feature scaffolding, and the structure check.',
    install:
      'pnpm add -D @bonyad/ravand-mcp\npnpm ravand add list form Customers\npnpm ravand check',
    docs: 'ravand-mcp',
  },
]

const folderStructure = `src/
├── routes/                          # Thin TanStack Router route files (options only)
├── modules/
│   ├── API/                         # Shared HTTP client (client.ts)
│   ├── Panel/                       # auth.ts, errors.ts, shell components
│   └── Orders/                      # Recursive PascalCase feature module
│       ├── Page.tsx                 # Main page (OrdersPage)
│       ├── api.ts                   # The only file calling HTTP
│       ├── schemas.ts               # Zod tableSearch + form schemas
│       ├── constants.ts             # Labels and Badge colours
│       ├── components/
│       │   └── OrderForm/
│       │       ├── OrderForm.tsx
│       │       └── index.ts         # Required barrel export
│       └── modules/                 # Recursive sub-modules for child routes
│           ├── Create/Page.tsx      # OrderCreatePage
│           └── Detail/
│               ├── Page.tsx         # OrderDetailPage (TabLayout)
│               ├── components/OrderSummary/{OrderSummary.tsx,index.ts}
│               └── modules/Edit/Page.tsx
├── components/<Name>/               # Shared components (<Name>.tsx + index.ts)
├── hooks/ · utils/ · assets/        # Shared hooks, utilities, static assets`

const places = [
  {
    to: '/components',
    title: 'Components',
    text: 'Every ui component, shadcn and Bonyad additions, with live examples.',
    icon: IconComponents,
  },
  {
    to: '/ravand',
    title: 'Ravand recipes',
    text: 'List, form, dialog, tabs: the demo’s real code.',
    icon: IconRoute,
  },
  {
    to: '/brandbook',
    title: 'Brandbook',
    text: 'Primary, secondary, YekanBakh, radius.',
    icon: IconPalette,
  },
  {
    to: '/configs',
    title: 'Configs',
    text: 'tsconfig, oxlint, oxfmt, commitlint presets.',
    icon: IconSettings,
  },
  {
    to: '/wiki',
    title: 'Wiki',
    text: 'Package guides and the repository’s guidelines.',
    icon: IconBook2,
  },
] as const

export function HomePage() {
  return (
    <div className="flex flex-col gap-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <BonyadLogo brand className="size-16 shrink-0 sm:size-24" />
        <PageHeader title="Bonyad">
          An open-source HeroUI-inspired UI &amp; TanStack admin panel
          foundation for any language, RTL or LTR, with language and direction
          set separately. The UI is shadcn, so what every engineer and every AI
          agent already knows about shadcn and TanStack is correct here. English
          and Persian texts are built in, with extra care for Persian (Jalali
          calendar, numbers in words, YekanBakh).
        </PageHeader>
      </div>

      <section aria-labelledby="packages" className="flex flex-col gap-4">
        <h2 id="packages" className="text-xl font-semibold">
          Packages
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {packages.map((pkg) => (
            <Card key={pkg.name}>
              <CardHeader>
                <CardTitle className="font-mono">{pkg.name}</CardTitle>
                <CardDescription>{pkg.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <CodeBlock code={pkg.install} title="install" />
              </CardContent>
              <CardFooter>
                <Link
                  to="/wiki/$slug"
                  params={{ slug: pkg.docs }}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  Read the guide
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="structure" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="structure" className="text-xl font-semibold">
            Folder structure
          </h2>
          <Link
            to="/wiki/$slug"
            params={{ slug: 'ravand-guidelines' }}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            Read the rules
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          Recursive feature modules with{' '}
          <code className="font-mono">Page.tsx</code> entry points, required{' '}
          <code className="font-mono">index.ts</code> component barrels, and
          thin routes — enforced automatically by{' '}
          <code className="font-mono">ravand check</code>.
        </p>
        <CodeBlock code={folderStructure} title="src/" />
      </section>

      <section aria-labelledby="sites" className="flex flex-col gap-4">
        <h2 id="sites" className="text-xl font-semibold">
          Live
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the Card inside is the text */}
          <a href={STORYBOOK_URL} className="group">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconComponents className="size-5 text-primary" aria-hidden />
                  Storybook
                  <IconExternalLink
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                </CardTitle>
                <CardDescription>
                  Every component and state, RTL and LTR, light and dark, with
                  axe, keyboard and visual tests.
                </CardDescription>
              </CardHeader>
            </Card>
          </a>
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the Card inside is the text */}
          <a href={DEMO_URL} className="group">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <IconLayoutDashboard
                    className="size-5 text-primary"
                    aria-hidden
                  />
                  Demo panel
                  <Badge variant="secondary">MSW</Badge>
                  <IconExternalLink
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                </CardTitle>
                <CardDescription>
                  A full Ravand panel on a mock API: lists, bulk delete, forms
                  with server errors, tabs, a denied route.
                </CardDescription>
              </CardHeader>
            </Card>
          </a>
        </div>
      </section>

      <section aria-labelledby="explore" className="flex flex-col gap-4">
        <h2 id="explore" className="text-xl font-semibold">
          Explore
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {places.map(({ to, title, text, icon: Icon }) => (
            <Link key={to} to={to} className="group">
              <Card
                size="sm"
                className="h-full transition-colors group-hover:border-primary"
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="size-5 text-primary" aria-hidden />
                    {title}
                  </CardTitle>
                  <CardDescription>{text}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
