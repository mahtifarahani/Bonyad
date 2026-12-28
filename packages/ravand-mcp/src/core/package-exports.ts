// The names a subpath of @bonyad/ravand really exports, against the ones an app imports.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const known = new Map<string, ReadonlySet<string>>()

/** From this package's own knowledge.json: the version the recipes and answers are about. */
function knownExports(): ReadonlyMap<string, ReadonlySet<string>> {
  if (known.size) return known
  try {
    const { modules } = JSON.parse(
      readFileSync(
        new URL('../../data/knowledge.json', import.meta.url),
        'utf8',
      ),
    ) as { modules: { name: string; exports: { name: string }[] }[] }
    for (const { name, exports } of modules)
      known.set(name, new Set(exports.map((entry) => entry.name)))
  } catch {
    // Not built: only the installed package counts.
  }
  return known
}

/** What a `.d.ts` exports; undefined when part of it comes from elsewhere (`export *`). */
export function declaredExports(code: string): Set<string> | undefined {
  if (/^export\s*\*\s*from/m.test(code)) return undefined
  const names = new Set<string>()
  for (const [, list] of code.matchAll(/^export\s+(?:type\s+)?\{([^}]*)\}/gm))
    for (const part of list!.split(',')) {
      const name = part.trim().split(/\s+/).at(-1)
      if (name) names.add(name)
    }
  for (const [, name] of code.matchAll(
    /^export\s+(?:declare\s+)?(?:abstract\s+)?(?:function|const|let|class|interface|type|enum)\s+(\w+)/gm,
  ))
    names.add(name!)
  return names.size ? names : undefined
}

/** The exports of the version the app has installed, in its `node_modules` or a workspace's above. */
function installedExports(appDir: string, subpath: string) {
  for (let dir = resolve(appDir); ; dir = dirname(dir)) {
    const root = join(dir, 'node_modules/@bonyad/ravand')
    const pkg = join(root, 'package.json')
    if (existsSync(pkg)) {
      const { exports } = JSON.parse(readFileSync(pkg, 'utf8')) as {
        exports?: Record<string, { types?: string } | string>
      }
      const entry = exports?.[`./${subpath}`]
      const types = typeof entry === 'object' ? entry.types : undefined
      return types && existsSync(join(root, types))
        ? declaredExports(readFileSync(join(root, types), 'utf8'))
        : undefined
    }
    if (dirname(dir) === dir) return undefined
  }
}

/** Shared words of two PascalCase or camelCase names. */
const words = (name: string) => name.split(/(?=[A-Z])/)
const likeness = (a: string, b: string) => {
  const wanted = words(a)
  return words(b).filter((word) => wanted.includes(word)).length
}

const RAVAND_IMPORT =
  /\b(?:import|export)\s+(?:type\s+)?(?:\w+\s*,\s*)?\{([^}]*)\}\s*from\s*['"]@bonyad\/ravand\/(\w+)['"]/g

/** The names `code` imports from `@bonyad/ravand/<module>` that it doesn't export, and what it does. */
export function unknownRavandExports(
  appDir: string,
  code: string,
): { name: string; index: number; module: string; fix: string }[] {
  return [...code.matchAll(RAVAND_IMPORT)].flatMap((match) => {
    const module = match[2]!
    const documented = knownExports().get(module)
    const installed = installedExports(appDir, module)
    const real = installed ?? documented
    if (!real) return []
    const start = match.index + match[0].indexOf('{') + 1
    return [
      ...match[1]!.matchAll(/(?<=^|,)\s*(?:type\s+(?!as\b))?(\w+)/g),
    ].flatMap((found) => {
      const name = found[1]!
      if (real.has(name) || documented?.has(name)) return []
      const home = [...knownExports()].find(([, names]) => names.has(name))?.[0]
      const names = [...real].sort(
        (a, b) => likeness(name, b) - likeness(name, a),
      )
      return [
        {
          name,
          module,
          index: start + found.index + found[0].lastIndexOf(name),
          fix: home
            ? `Import ${name} from '@bonyad/ravand/${home}'.`
            : `It exports ${names.slice(0, 12).join(', ')}${names.length > 12 ? `… (all: ravand_get_api({ names: ["${module}"] }))` : ''}.`,
        },
      ]
    })
  })
}
