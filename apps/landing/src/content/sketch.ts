import { GITHUB_URL } from './copy'

/** Where the running Sketch lives. Unset until it is deployed: the page then explains how to run it. */
export const SKETCH_URL: string | undefined =
  import.meta.env.VITE_SKETCH_URL || undefined
export const SKETCH_README = `${GITHUB_URL}/tree/main/apps/sketch#readme`

export const sketchCommands = `git clone ${GITHUB_URL}.git && cd Bonyad
pnpm install && pnpm build
cp apps/sketch/.env.example apps/sketch/.env.local
pnpm --filter @bonyad/sketch dev`
