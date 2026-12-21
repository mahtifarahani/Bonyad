/**
 * Where the other Bonyad sites live. Set at build time (`VITE_STORYBOOK_URL=… pnpm build`) for each
 * deployment; the defaults assume they are served next to the hub.
 */
export const STORYBOOK_URL = import.meta.env.VITE_STORYBOOK_URL ?? '/storybook/'
export const DEMO_URL = import.meta.env.VITE_DEMO_URL ?? '/demo/'
export const REPOSITORY_URL =
  import.meta.env.VITE_REPOSITORY_URL ??
  'https://github.com/mahtifarahani/bonyad'

/** A Storybook story by id, e.g. `ui-button--all-states`. */
export const storyUrl = (id: string) =>
  `${STORYBOOK_URL.replace(/\/$/, '')}/?path=/story/${id}`

/** A file in the repository's default branch. */
export const repoFileUrl = (path: string) =>
  `${REPOSITORY_URL}/blob/main/${path}`

/** shadcn's documentation page for a component. */
export const shadcnDocsUrl = (name: string) =>
  `https://ui.shadcn.com/docs/components/base/${name}`
