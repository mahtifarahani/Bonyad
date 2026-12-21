import type { ShellHotkey } from './shortcuts'
import type { IconName } from '@/components/Icon/Icon'
import type { ReactNode } from 'react'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

export type PaletteCommand = {
  id: string
  group: 'actions' | 'view' | 'theme'
  label: string
  icon: IconName
  shortcut?: ShellHotkey
  keywords?: string[]
  checked?: boolean
  run(): void
}
type Registry = {
  commands: PaletteCommand[]
  register(key: symbol, list: PaletteCommand[]): () => void
}
type Palette = { open(): void; close(): void; toggle(): void; isOpen: boolean }
const CommandsContext = createContext<Registry | null>(null)
const PaletteContext = createContext<Palette | null>(null)

export function CommandsProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState(new Map<symbol, PaletteCommand[]>())
  const [isOpen, setOpen] = useState(false)
  const register = useCallback((key: symbol, list: PaletteCommand[]) => {
    setGroups((prev) => new Map(prev).set(key, list))
    return () =>
      setGroups((prev) => {
        const next = new Map(prev)
        next.delete(key)
        return next
      })
  }, [])
  const registry = useMemo(
    () => ({ commands: [...groups.values()].flat(), register }),
    [groups, register],
  )
  const palette = useMemo(
    () => ({
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      toggle: () => setOpen((v) => !v),
    }),
    [isOpen],
  )
  return (
    <CommandsContext value={registry}>
      <PaletteContext value={palette}>{children}</PaletteContext>
    </CommandsContext>
  )
}
function useRegistry(): Registry {
  const value = useContext(CommandsContext)
  if (!value) throw new Error('Commands hooks require CommandsProvider')
  return value
}
export function useRegisterCommands(list: PaletteCommand[]): void {
  const { register } = useRegistry()
  const latest = useRef(list)
  useEffect(() => {
    latest.current = list
  })
  // Inline command arrays must not re-register merely because a callback changed identity.
  const signature = JSON.stringify(list)
  useEffect(() => {
    const commands: PaletteCommand[] = JSON.parse(signature)
    return register(
      Symbol(),
      commands.map((command) => ({
        ...command,
        run: () => latest.current.find((c) => c.id === command.id)?.run(),
      })),
    )
  }, [register, signature])
}
export function useCommands(): PaletteCommand[] {
  return useRegistry().commands
}
export function usePalette(): Palette {
  const value = useContext(PaletteContext)
  if (!value) throw new Error('usePalette requires CommandsProvider')
  return value
}
