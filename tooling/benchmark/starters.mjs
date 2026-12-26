#!/usr/bin/env node
// Makes each stack's official starter, with the help for coding agents that its own docs recommend.
//
//   node starters.mjs [bonyad react-admin refine shadcn]
//
// They live outside the repository (BENCH_DIR, default: the system's temp folder), so an agent never
// sees Bonyad's source, whichever stack it works on.
import { execFile } from 'node:child_process'
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const exec = promisify(execFile)
export const benchDir =
  process.env.BENCH_DIR ?? join(realpathSync(tmpdir()), 'panel-bench')
export const startersDir = join(benchDir, 'starters')

const sh = (command, cwd) =>
  exec('sh', ['-c', `${command} < /dev/null`], {
    cwd,
    maxBuffer: 64 * 1024 * 1024,
    timeout: 5 * 60_000,
  })
const install = '--no-audit --no-fund --loglevel=error'

const context7 = { url: 'https://mcp.context7.com/mcp' }

export const stacks = {
  bonyad: {
    name: 'Bonyad',
    about:
      'Vite, @bonyad/ui (shadcn components on Base UI) and @bonyad/ravand (TanStack panel layer)',
    mcp: {
      'bonyad-ui': { command: 'npx', args: ['bonyad-ui-mcp'] },
      'bonyad-ravand': { command: 'npx', args: ['bonyad-ravand-mcp'] },
    },
    async create(dir) {
      mkdirSync(dir)
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'panel', private: true, type: 'module' }),
      )
      // The packages from npm, as a new user gets them. BONYAD_PACKAGES, a folder of `pnpm pack` files,
      // measures the next version before it is released; the landing page never shows those numbers.
      const from = process.env.BONYAD_PACKAGES
      const packed = (name) => {
        if (!from) return `@bonyad/${name}`
        const file = readdirSync(from).find((f) =>
          new RegExp(`^bonyad-${name}-\\d.*\\.tgz$`).test(f),
        )
        if (!file) throw new Error(`${from} has no @bonyad/${name}`)
        return `"${join(from, file)}"`
      }
      await sh(
        `npm install ${install} ${packed('ui')} ${packed('ravand')} @tabler/icons-react @tanstack/react-router @tanstack/react-query @tanstack/react-table @tanstack/react-form @tanstack/react-hotkeys sonner zod react react-dom tailwind-variants && npm install -D ${install} ${packed('ravand-mcp')} ${packed('ui-mcp')} @tanstack/router-plugin tailwindcss @tailwindcss/vite vite @vitejs/plugin-react typescript msw @types/react @types/react-dom @types/node`,
        dir,
      )
      await sh('npx ravand add panel Shop --locale en-US', dir)
    },
    agents: (dir) =>
      ['ui', 'ravand']
        .map((name) =>
          readFileSync(
            join(dir, 'node_modules/@bonyad', name, 'AGENTS.md'),
            'utf8',
          ),
        )
        .join('\n'),
    skills(dir) {
      for (const name of ['ui', 'ravand'])
        cpSync(
          join(dir, 'node_modules/@bonyad', name, 'skills'),
          join(dir, '.claude/skills'),
          { recursive: true },
        )
    },
  },

  'react-admin': {
    name: 'react-admin',
    about: 'Vite and react-admin with Material UI',
    mcp: { context7 },
    docs: 'Documentation: context7, library /marmelab/react-admin.',
    async create(dir) {
      await sh(
        `npx -y create-react-admin@latest ${dir.split('/').pop()} --data-provider none --auth-provider none --resource skip --install npm`,
        join(dir, '..'),
      )
    },
    skills: (dir) =>
      sh(
        'npx -y skills add marmelab/react-admin --skill react-admin react-admin-i18n --agent claude-code --copy -y',
        dir,
      ),
  },

  refine: {
    name: 'Refine',
    about: 'Vite and Refine with Ant Design',
    mcp: { context7 },
    docs: 'Documentation: context7, library /refinedev/refine.',
    // Refine publishes no agent skill. Its starter has two example sections to copy from.
    async create(dir) {
      // It asks for an email address even with a preset; Enter leaves it empty.
      await exec(
        'expect',
        [
          '-c',
          `set timeout 200
spawn npx -y create-refine-app@latest --preset refine-antd --disable-telemetry ${dir.split('/').pop()}
expect -re "Mind sharing your email"
sleep 1
send "\\r"
expect eof`,
        ],
        { cwd: join(dir, '..'), maxBuffer: 64 * 1024 * 1024, timeout: 240_000 },
      )
    },
  },

  shadcn: {
    name: 'shadcn/ui + TanStack',
    about:
      'Vite and shadcn/ui, with every component added, plus TanStack Router, Query and Table and React Hook Form',
    mcp: { shadcn: { command: 'npx', args: ['shadcn@latest', 'mcp'] } },
    async create(dir) {
      await sh(
        `npx -y shadcn@latest init -t vite -b base -p vega -y -n ${dir.split('/').pop()} --no-monorepo`,
        join(dir, '..'),
      )
      await sh('npx -y shadcn@latest add -a -y', dir)
      await sh(
        `npm install ${install} @tanstack/react-router @tanstack/react-query @tanstack/react-table react-hook-form @hookform/resolvers zod sonner`,
        dir,
      )
      // One generated file has an unused import, which would fail the type check of every run.
      const file = join(dir, 'src/components/ui/scroll-area.tsx')
      writeFileSync(
        file,
        readFileSync(file, 'utf8').replace(
          /^import \* as React from "react"\n/,
          '',
        ),
      )
    },
    skills: (dir) =>
      sh(
        'npx -y skills add shadcn/ui --skill shadcn --agent claude-code --copy -y',
        dir,
      ),
  },
}

async function make(id) {
  const stack = stacks[id]
  const dir = join(startersDir, `${id}-new`)
  rmSync(dir, { recursive: true, force: true })
  await stack.create(dir)
  await stack.skills?.(dir)
  rmSync(join(dir, '.git'), { recursive: true, force: true })

  writeFileSync(
    join(dir, 'AGENTS.md'),
    [
      '# Admin panel',
      '',
      `Built with ${stack.about}.`,
      'Build with `npx vite build`; check types with `npx tsc --noEmit`.',
      // Parallel runs would meet on the same ports, and testing is this benchmark's job.
      "Check your work with those two only. Don't start a server or a browser: someone else tests the panel.",
      ...(stack.docs ? [stack.docs] : []),
      '',
      stack.agents?.(dir) ?? '',
    ].join('\n'),
  )
  writeFileSync(join(dir, 'CLAUDE.md'), '@AGENTS.md\n')
  // Claude Code and Command Code both read it.
  writeFileSync(
    join(dir, '.mcp.json'),
    JSON.stringify({
      mcpServers: Object.fromEntries(
        Object.entries(stack.mcp).map(([name, s]) => [
          name,
          s.url ? { type: 'http', ...s } : s,
        ]),
      ),
    }),
  )
  // The same skills where Command Code looks for them.
  if (stack.skills)
    cpSync(join(dir, '.claude/skills'), join(dir, '.agents/skills'), {
      recursive: true,
    })
  writeFileSync(
    join(dir, '.gitignore'),
    'node_modules\ndist\n.tanstack\n*.tsbuildinfo\n',
  )
  // A starter that does not build on its own would blame the agent for it.
  await sh('npx vite build && npx tsc --noEmit', dir)
  rmSync(join(dir, 'dist'), { recursive: true, force: true })
  const final = join(startersDir, id)
  rmSync(final, { recursive: true, force: true })
  renameSync(dir, final)
  console.log(`${id}: ready`)
}

/** The installed versions, for the report. */
export function versions(id) {
  const names = {
    bonyad: ['@bonyad/ui', '@bonyad/ravand'],
    'react-admin': ['react-admin'],
    refine: ['@refinedev/core', '@refinedev/antd', 'antd'],
    shadcn: ['shadcn', '@tanstack/react-router', '@tanstack/react-table'],
  }[id]
  return Object.fromEntries(
    names.map((name) => [
      name,
      JSON.parse(
        readFileSync(
          join(startersDir, id, 'node_modules', name, 'package.json'),
          'utf8',
        ),
      ).version,
    ]),
  )
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(startersDir, { recursive: true })
  const wanted = process.argv.slice(2)
  const ids = wanted.length ? wanted : Object.keys(stacks)
  const results = await Promise.allSettled(ids.map(make))
  for (const [i, result] of results.entries())
    if (result.status === 'rejected') {
      const { message, stdout, stderr } = result.reason
      console.error(
        `${ids[i]}: ${message}\n${(stdout ?? '').slice(-1500)}\n${(stderr ?? '').slice(-1500)}`,
      )
      process.exitCode = 1
    }
  if (!existsSync(startersDir)) process.exitCode = 1
}
