import type { PackageName } from '../i18n/types'

export const GITHUB_URL = 'https://github.com/mahtifarahani/Bonyad'
export const NPM_UI_URL = 'https://www.npmjs.com/package/@bonyad/ui'

/** The demo panel (apps/demo). A build without VITE_DEMO_URL shows no link to it. */
export const DEMO_URL: string | undefined =
  import.meta.env.VITE_DEMO_URL ||
  (import.meta.env.DEV ? 'http://localhost:5190' : undefined)

export const PACKAGE_HREFS: Record<PackageName, string> = {
  '@bonyad/ui': NPM_UI_URL,
  '@bonyad/ravand': 'https://www.npmjs.com/package/@bonyad/ravand',
  '@bonyad/ui-mcp': 'https://www.npmjs.com/package/@bonyad/ui-mcp',
  '@bonyad/ravand-mcp': 'https://www.npmjs.com/package/@bonyad/ravand-mcp',
}

export const APP_PACKAGES = '@bonyad/ui @tabler/icons-react tailwind-variants'

export const PANEL_PACKAGES =
  '@bonyad/ui @bonyad/ravand @tabler/icons-react @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form @tanstack/react-hotkeys sonner zod'

export const CLI_INSTALL_COMMAND = 'pnpm add -D @bonyad/ravand-mcp'

export const CLAUDE_MCP_APP =
  'claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp'

export const CLAUDE_MCP_PANEL = [
  'claude mcp add bonyad-ui -- pnpm dlx @bonyad/ui-mcp',
  'claude mcp add bonyad-ravand -- pnpm dlx @bonyad/ravand-mcp',
].join('\n')

export const MCP_JSON_APP = JSON.stringify(
  {
    mcpServers: {
      'bonyad-ui': {
        command: 'pnpm',
        args: ['dlx', '@bonyad/ui-mcp'],
      },
    },
  },
  null,
  2,
)

export const MCP_JSON_PANEL = JSON.stringify(
  {
    mcpServers: {
      'bonyad-ui': {
        command: 'pnpm',
        args: ['dlx', '@bonyad/ui-mcp'],
      },
      'bonyad-ravand': {
        command: 'pnpm',
        args: ['dlx', '@bonyad/ravand-mcp'],
      },
    },
  },
  null,
  2,
)
