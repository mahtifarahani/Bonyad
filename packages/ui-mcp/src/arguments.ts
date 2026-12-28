// The parameters of a tool. The same file is in both MCP packages
// (`tooling/knowledge/knowledge.test.mjs` compares them).
import * as z from 'zod'

/**
 * A tool's input that refuses a parameter it does not have and lists the ones it has. The MCP SDK
 * alone drops `{ dir }` and then only says that `appDir` is missing, or answers as if nothing was asked.
 */
export function toolInput<T extends z.ZodRawShape>(tool: string, shape: T) {
  const takes = Object.entries(shape)
    .map(([name, schema]) =>
      (schema as z.ZodType).safeParse(undefined).success
        ? name
        : `${name} (required)`,
    )
    .join(', ')
  return z.strictObject(shape, {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? `${tool} has no parameter ${issue.keys.map((key) => `"${key}"`).join(', ')}. Its parameters: ${takes || 'none'}`
        : undefined,
  })
}
