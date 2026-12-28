// The names a subpath of @bonyad/ui really exports, against the ones an app imports.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { knowledge } from './knowledge.js'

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
    const root = join(dir, 'node_modules/@bonyad/ui')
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

const documentedExports = () => {
  try {
    return knowledge().components.map(
      ({ importPath, exports }) => [importPath, new Set(exports)] as const,
    )
  } catch {
    // Not built: only the installed package counts.
    return []
  }
}

const words = (name: string) => name.split(/(?=[A-Z])/)
const likeness = (a: string, b: string) => {
  const wanted = words(a)
  return words(b).filter((word) => wanted.includes(word)).length
}

const UI_NAMES =
  /\b(?:import|export)\s+(?:type\s+)?(?:\w+\s*,\s*)?\{([^}]*)\}\s*from\s*['"](@bonyad\/ui\/([\w/-]+))['"]/g

/** The names `code` imports from `@bonyad/ui/<name>` that it doesn't export, and what it does. */
export function unknownUiExports(
  appDir: string,
  code: string,
): { name: string; index: number; from: string; fix: string }[] {
  return [...code.matchAll(UI_NAMES)].flatMap((match) => {
    const from = match[2]!
    const all = documentedExports()
    const documented = all.find(([path]) => path === from)?.[1]
    const real = installedExports(appDir, match[3]!) ?? documented
    if (!real) return []
    const start = match.index + match[0].indexOf('{') + 1
    return [
      ...match[1]!.matchAll(/(?<=^|,)\s*(?:type\s+(?!as\b))?(\w+)/g),
    ].flatMap((found) => {
      const name = found[1]!
      if (real.has(name) || documented?.has(name)) return []
      const home = all.find(([, names]) => names.has(name))?.[0]
      const names = [...real].sort(
        (a, b) => likeness(name, b) - likeness(name, a),
      )
      return [
        {
          name,
          from,
          index: start + found.index + found[0].lastIndexOf(name),
          fix: home
            ? `Import ${name} from '${home}'.`
            : `It exports ${names.slice(0, 12).join(', ')}${names.length > 12 ? '…' : ''}.`,
        },
      ]
    })
  })
}
