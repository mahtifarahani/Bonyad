import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { closestIcons, installedIcons, unknownIcons } from './icons.js'

const demo = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../../apps/demo',
)

describe('icon names', () => {
  const icons = installedIcons(demo)!

  it('reads the icons the app has installed', () => {
    expect(icons.size).toBeGreaterThan(4000)
    expect(icons.has('IconPlus')).toBe(true)
    expect(installedIcons('/no/such/app')).toBeUndefined()
  })

  it('finds the imported names that do not exist, and real ones near them', () => {
    const code = `import {
  IconPlus,
  IconCurrencyToman as Toman,
  type IconProps,
} from '@tabler/icons-react'
import { IconMine } from './icons'`
    const unknown = unknownIcons(code, icons)
    expect(unknown.map(({ name }) => name)).toEqual(['IconCurrencyToman'])
    expect(code.slice(unknown[0]!.index)).toMatch(/^IconCurrencyToman/)
    const close = closestIcons('IconCurrencyToman', icons)
    expect(close).toHaveLength(3)
    for (const name of close) {
      expect(name).toContain('Currency')
      expect(icons.has(name)).toBe(true)
    }
    expect(closestIcons('IconPluss', icons)[0]).toBe('IconPlus')
    expect(closestIcons('IconTriangleAlert', icons)[0]).toBe(
      'IconAlertTriangle',
    )
    expect(closestIcons('IconXCircle', icons)[0]).toBe('IconCircleX')
    expect(closestIcons('IconSave', icons)[0]).toBe('IconDeviceFloppy')
    expect(closestIcons('IconMoreHorizontal', icons)[0]).toBe('IconDots')
  })
})
