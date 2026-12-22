// The recipes are defined once, in apps/demo/recipes.json (the MCP server reads the same file).
// Every file shown is the demo's real code, type-checked and end-to-end tested.
import data from '../../../demo/recipes.json'

const sources = import.meta.glob<string>(
  ['../../../demo/src/**/*.{ts,tsx,css}', '../../../demo/vite.config.ts'],
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
)

export interface RecipeFile {
  path: string
  code: string
}

export interface Recipe {
  slug: string
  title: string
  summary: string
  /** The demo page that runs it. */
  demoPath: string
  points: string[]
  files: RecipeFile[]
}

export const recipes: Recipe[] = data.recipes.map((recipe) => ({
  ...recipe,
  files: recipe.files.map((file) => {
    const relativeToDemo = file.startsWith('../')
      ? file.slice(3)
      : `src/${file}`
    const code = sources[`../../../demo/${relativeToDemo}`]
    if (code === undefined)
      throw new Error(`recipes.json names a missing demo file: ${file}`)
    return { path: `apps/demo/${relativeToDemo}`, code }
  }),
}))
