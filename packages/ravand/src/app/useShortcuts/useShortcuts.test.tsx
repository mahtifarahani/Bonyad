import { useEffect } from 'react'

import { HotkeysProvider, useHotkey } from '@tanstack/react-hotkeys'
import { act, render } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { type Shortcut, useShortcuts } from './useShortcuts'

function Save({ onSave }: { onSave: () => void }) {
  useHotkey('Mod+S', onSave, { meta: { name: 'Save', group: 'Form' } })
  return null
}

function Unnamed() {
  useHotkey('Mod+U', () => {})
  return null
}

describe('useShortcuts', () => {
  it('lists named shortcuts once, and runs them', () => {
    const onSave = vi.fn<() => void>()
    const seen: Shortcut[][] = []
    function List() {
      const shortcuts = useShortcuts()
      useEffect(() => {
        seen.push(shortcuts)
      })
      return null
    }
    render(
      <HotkeysProvider defaultOptions={{ platform: 'windows' }}>
        <Save onSave={onSave} />
        <Save onSave={onSave} />
        <Unnamed />
        <List />
      </HotkeysProvider>,
    )
    const shortcuts = seen.at(-1) ?? []
    expect(
      shortcuts.map(({ name, group, hotkey, status }) => ({
        name,
        group,
        hotkey,
        status,
      })),
    ).toEqual([
      { name: 'Save', group: 'Form', hotkey: 'Mod+S', status: 'active' },
    ])
    act(() => {
      shortcuts[0]?.trigger()
    })
    expect(onSave).toHaveBeenCalledTimes(1)
  })
})
