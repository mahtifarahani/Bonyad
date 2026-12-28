// Checks the icon names an app imports against the @tabler/icons-react it has installed.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

import { distance } from './match.js'

/** The other names of the package's entry that look like an icon. */
const NOT_ICONS = new Set(['Icon', 'IconNode', 'IconProps'])
const cache = new Map<string, ReadonlySet<string>>()

/** The package's entry in the nearest `node_modules`, in the app or above it (a workspace). */
function entryPath(appDir: string): string | undefined {
  for (let dir = resolve(appDir); ; dir = dirname(dir)) {
    const path = join(
      dir,
      'node_modules/@tabler/icons-react/dist/esm/tabler-icons-react.mjs',
    )
    if (existsSync(path)) return path
    if (dirname(dir) === dir) return undefined
  }
}

/** Every icon of the installed package; undefined when it can't be read. */
export function installedIcons(
  appDir: string,
): ReadonlySet<string> | undefined {
  try {
    const path = entryPath(appDir)
    if (!path) return undefined
    const cached = cache.get(path)
    if (cached) return cached
    const entry = readFileSync(path, 'utf8')
    const names = new Set(
      [...entry.matchAll(/\bas (Icon\w+)/g)].map((match) => match[1]!),
    )
    if (!names.size) return undefined
    cache.set(path, names)
    return names
  } catch {
    return undefined
  }
}

const wordsOf = (name: string) =>
  name
    .replace(/^Icon/, '')
    .split(/(?=[A-Z])|(?<=\D)(?=\d)/)
    .filter(Boolean)

/** Common Lucide or guessed names mapped to their real Tabler icon name. */
const ICON_ALIASES: Record<string, string> = {
  IconSave: 'IconDeviceFloppy',
  IconMoreHorizontal: 'IconDots',
  IconMoreVertical: 'IconDotsVertical',
  IconTrash2: 'IconTrash',
  IconEdit2: 'IconEdit',
  IconEdit3: 'IconPencil',
  IconLogOut: 'IconLogout',
  IconLogIn: 'IconLogin',
  IconBarChart2: 'IconChartBar',
  IconBarChart3: 'IconChartBar',
  IconPieChart: 'IconChartPie',
  IconLineChart: 'IconChartLine',
}

/** Up to three real icons for a wrong name: alias or word-order match first, then typo and shared words. */
export function closestIcons(name: string, icons: Iterable<string>): string[] {
  const list = [...icons]
  const alias = ICON_ALIASES[name]
  const wanted = wordsOf(name)
  const wantedKey = [...wanted].sort().join('|')
  const ranked = list
    .map((icon) => {
      const words = wordsOf(icon)
      const shared = words.filter((word) => wanted.includes(word)).length
      const sameWords =
        words.length === wanted.length &&
        [...words].sort().join('|') === wantedKey
          ? 12
          : 0
      const typo = Math.max(0, 3 - distance(name, icon, 2))
      const aliasBonus = alias === icon ? 20 : 0
      return {
        icon,
        score:
          aliasBonus + sameWords + typo * 5 + shared * 2 - words.length * 0.5,
      }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ icon }) => icon)
  return ranked
}

const TABLER_IMPORT =
  /\b(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]@tabler\/icons-react['"]/g

/** The names a file imports from @tabler/icons-react that the installed package doesn't have. */
export function unknownIcons(
  code: string,
  icons: ReadonlySet<string>,
): { name: string; index: number }[] {
  return [...code.matchAll(TABLER_IMPORT)].flatMap((match) => {
    const start = match.index + match[0].indexOf('{') + 1
    return [...match[1]!.matchAll(/(?<=^|,)\s*(?:type\s+)?(Icon\w*)/g)].flatMap(
      (found) => {
        const name = found[1]!
        return NOT_ICONS.has(name) || icons.has(name)
          ? []
          : [{ name, index: start + found.index + found[0].indexOf(name) }]
      },
    )
  })
}
