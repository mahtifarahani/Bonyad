import commitlint from '../../../../packages/ui/configs/commitlint.config.mjs?raw'
import components from '../../../../packages/ui/configs/components.json?raw'
import lintStaged from '../../../../packages/ui/configs/lint-staged.json?raw'
import oxfmt from '../../../../packages/ui/configs/oxfmtrc.json?raw'
import oxlint from '../../../../packages/ui/configs/oxlintrc.json?raw'
import tsconfig from '../../../../packages/ui/configs/tsconfig.react.json?raw'

export interface ConfigPreset {
  file: string
  /** Where it goes in an app. */
  target: string
  description: string
  content: string
}

/** The presets shipped in `@bonyad/ui/configs/*`, read from the package itself. */
export const configPresets: ConfigPreset[] = [
  {
    file: 'tsconfig.react.json',
    target:
      'tsconfig.json → "extends": "@bonyad/ui/configs/tsconfig.react.json"',
    description:
      'Strict TypeScript for a Vite + React app, with the `@/` alias to `src/`.',
    content: tsconfig,
  },
  {
    file: 'components.json',
    target: 'components.json',
    description:
      'shadcn CLI settings that match the package (ui-sdk-vega, RTL, Tabler), for copying a component into an app.',
    content: components,
  },
  {
    file: 'oxlintrc.json',
    target: '.oxlintrc.json',
    description:
      'oxlint rules used across Bonyad: correctness errors, type imports, hooks, a11y, no import cycles.',
    content: oxlint,
  },
  {
    file: 'oxfmtrc.json',
    target: '.oxfmtrc.json',
    description:
      'oxfmt formatting: no semicolons, single quotes, trailing commas.',
    content: oxfmt,
  },
  {
    file: 'commitlint.config.mjs',
    target: 'commitlint.config.mjs',
    description: 'Conventional Commits, which drive semantic-release.',
    content: commitlint,
  },
  {
    file: 'lint-staged.json',
    target: 'package.json → "lint-staged"',
    description: 'oxlint --fix and oxfmt on staged files.',
    content: lintStaged,
  },
]
